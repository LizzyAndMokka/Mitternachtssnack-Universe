// Tulpenquasten: Entwurf vom 28.12.2026, aufgehoben für später (Bild: tulpenquasten.png).
// Kachel 192 × 16 Punkte, im Spiel doppelt so groß. mal(name, breite, höhe, r => …) und r(farbe, x, y, breite, höhe) wie in kartenduell/spiel.js.
// DICHT = true: weniger Tulpen, dahinter eine niedrige dichte Fransenreihe.
const DICHT = false;
mal('--tulpenquasten', 192, 16, r => {
  let z = 11; const n = m => (z = z * 48271 % 2147483647) % m, W = 192, P = DICHT ? 12 : 8;
  const f = (c, x, y) => r(c, ((x % W) + W) % W, y, 1, 1);
  if (DICHT) for (let x = 0; x < W; x += 2) { const h = 4 + n(3); for (let t = 0; t < h; t++) { f('#8f8663', x, 13 - t); f('#615e49', x + 1, 13 - t); } }
  for (let x = P / 2; x < W; x += P) {
    const k = n(3) - 1;
    for (let u = -3; u <= 3; u++) {
      const h = Math.abs(u) === 3 ? 4 + n(2) : 6 + n(2);
      for (let t = 0; t < h; t++) {
        const w = t < 1 ? u * .45 : t < 2 ? u * .75 : u, a = Math.round(x + w + k * t / 6);
        f(t < 1 ? '#8f7c50' : Math.abs(u) === 3 ? '#a8915f' : ['#efdfb6', '#c9b27e'][(u + 3) % 2 ? 0 : 1], a, 9 - t);
      }
      f(['#fff3d0', '#d9c698'][u & 1], Math.round(x + u + k * (h - 1) / 6), 10 - h);
    }
    f('#c98a2a', x - 1, 10); f('#ffd35c', x, 10); f('#c98a2a', x + 1, 10);
    for (const [u, c] of [[-1, '#fff3d0'], [0, '#ffd35c'], [1, '#c98a2a']]) { f(c, x + u, 11); f(c, x + u, 12); }
    f('#8f5f1c', x + 1, 12); f('#e9d9b0', x, 13);
  }
  r('#ffd35c', 0, 14, W, 1); r('#c98a2a', 0, 15, W, 1);
  for (let x = 0; x < W; x += 6) { r('#c98a2a', x, 14, 2, 1); r('#ffd35c', x + 3, 15, 2, 1); }
});
