// contrast.js: verifică contrastul AA al textului vizibil, inclusiv peste sticlă (fundaluri translucide).
// Cum: notează culoarea și locul fiecărui text, ascunde tot textul, face o captură doar cu fundalul
// și compară culoarea textului cu cel mai luminos și cel mai întunecat pixel de sub el.
// Folosire (din alt script Playwright): const verifica = require('./contrast.js'); const probleme = await verifica(page);
// Pragul: 4,5:1 pentru text normal, 3:1 pentru text mare (≥ 24 px, sau ≥ 18,66 px îngroșat).
module.exports = async function verificaContrast(page) {
  const texte = await page.evaluate(() => {
    const rez = [];
    // orice culoare CSS (și oklch) → [r, g, b, a], desenată pe un pixel de canvas
    const cv = document.createElement('canvas'); cv.width = cv.height = 1;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1);
      const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const vazute = new Set();
    let n;
    while ((n = w.nextNode())) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement;
      if (!el || vazute.has(el)) continue;
      vazute.add(el);
      if (el.closest('[aria-hidden="true"], .ascuns-vizual, script, style, svg')) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility !== 'visible' || +cs.opacity === 0) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      const b = r.getBoundingClientRect();
      if (b.width < 2 || b.height < 2 || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) continue;
      // textul acoperit de alt strat (de exemplu trecut pe sub antetul fix) nu se vede, deci nu-l verificăm
      const cxp = Math.min(innerWidth - 1, Math.max(0, b.left + b.width / 2)), cyp = Math.min(innerHeight - 1, Math.max(0, b.top + b.height / 2));
      const acoperit = [b.top + 2, cyp, b.bottom - 2].some((y) => {
        const sus = document.elementFromPoint(cxp, Math.min(innerHeight - 1, Math.max(0, y)));
        return sus && sus !== el && !el.contains(sus) && !sus.contains(el);
      });
      if (acoperit) continue;
      // opacitatea strămoșilor (butoane dezactivate etc.)
      let op = 1; for (let p = el; p; p = p.parentElement) op *= +getComputedStyle(p).opacity;
      if (op < 0.05) continue;
      const m = rgba(cs.color);
      const px = parseFloat(cs.fontSize), gros = +cs.fontWeight >= 700;
      rez.push({ text: n.textContent.trim().slice(0, 40), c: m, op, mare: px >= 24 || (gros && px >= 18.66),
        x: Math.max(0, b.left), y: Math.max(0, b.top), w: Math.min(b.width, innerWidth - b.left), h: Math.min(b.height, innerHeight - b.top),
        dezactivat: !!el.closest(':disabled, [aria-disabled="true"]') });
    }
    return rez;
  });
  // Ascundem textul (și caretul), oprim animațiile, apoi captura fundalului
  const stil = await page.addStyleTag({ content: '*{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important}input::placeholder,textarea::placeholder{color:transparent!important}.viu-cursor,.viu-cursor-bara,.viu-ecou,.viu-gravura{display:none!important}' });
  await page.waitForTimeout(120);
  const poza = await page.screenshot({ type: 'png' });
  await stil.evaluate((s) => s.remove());
  return page.evaluate(async ({ b64, texte }) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0);
    const k = img.width / innerWidth;
    const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const L = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const cr = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const probleme = [];
    for (const t of texte) {
      if (t.dezactivat) continue; // textul butoanelor dezactivate nu intră în AA (WCAG 1.4.3)
      const d = cx.getImageData(Math.floor(t.x * k), Math.floor(t.y * k), Math.max(1, Math.floor(t.w * k)), Math.max(1, Math.floor(t.h * k))).data;
      let min = 1, max = 0, rmin, rmax;
      for (let i = 0; i < d.length; i += 4 * 3) { // un pixel din 3 e destul
        const l = L(d[i], d[i + 1], d[i + 2]);
        if (l < min) { min = l; rmin = [d[i], d[i + 1], d[i + 2]]; }
        if (l > max) { max = l; rmax = [d[i], d[i + 1], d[i + 2]]; }
      }
      const a = (t.c[3] === undefined ? 1 : t.c[3]) * t.op;
      // culoarea textului amestecată cu fundalul, dacă e translucidă (pe cel mai defavorabil fundal)
      const amesteca = (bg) => [0, 1, 2].map((i) => t.c[i] * a + bg[i] * (1 - a));
      const c1 = cr(L(...amesteca(rmin)), min), c2 = cr(L(...amesteca(rmax)), max);
      const c = Math.min(c1, c2), prag = t.mare ? 3 : 4.5;
      if (c < prag) probleme.push({ text: t.text, contrast: +c.toFixed(2), prag, culoare: 'rgb(' + t.c.slice(0, 3).join(',') + ')', fundal: 'rgb(' + (c1 < c2 ? rmin : rmax).join(',') + ')' });
    }
    return probleme;
  }, { b64: poza.toString('base64'), texte });
};
