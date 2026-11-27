/* Fundo do site do Renato: curvas de nível em azul-cobalto que se desenham e escorrem devagar,
   como um mapa de relevo vivo (canvas 2D em 2x, ~24 qps, para fora da aba). */
(function () {
  var cv = document.createElement('canvas'); cv.className = 'fundo'; cv.setAttribute('aria-hidden', 'true');
  var c = cv.getContext('2d'); if (!c) return;
  document.body.prepend(cv);
  var P = new Uint8Array(512), i;
  var semente = [151,160,137,91,90,15,131,13,201,95,96,53,194,233,7,225,140,36,103,30,69,142,8,99,37,240,21,10,23,190,6,148,247,120,234,75,0,26,197,62,94,252,219,203,117,35,11,32,57,177,33,88,237,149,56,87,174,20,125,136,171,168,68,175,74,165,71,134,139,48,27,166,77,146,158,231,83,111,229,122,60,211,133,230,220,105,92,41,55,46,245,40,244,102,143,54,65,25,63,161,1,216,80,73,209,76,132,187,208,89,18,169,200,196,135,130,116,188,159,86,164,100,109,198,173,186,3,64,52,217,226,250,124,123,5,202,38,147,118,126,255,82,85,212,207,206,59,227,47,16,58,17,182,189,28,42,223,183,170,213,119,248,152,2,44,154,163,70,221,153,101,155,167,43,172,9,129,22,39,253,19,98,108,110,79,113,224,232,178,185,112,104,218,246,97,228,251,34,242,193,238,210,144,12,191,179,162,241,81,51,145,235,249,14,239,107,49,192,214,31,181,199,106,157,184,84,204,176,115,121,50,45,127,4,150,254,138,236,205,93,222,114,67,29,24,72,243,141,128,195,78,66,215,61,156,180];
  for (i = 0; i < 512; i++) P[i] = semente[i & 255];
  function fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
  function grad(hh, x, y) { var u = (hh & 1) ? x : -x, v = (hh & 2) ? y : -y; return (hh & 4) ? u + v : (u + v) * .7; }
  function ruido(x, y) {
    var X = Math.floor(x), Y = Math.floor(y); x -= X; y -= Y; X &= 255; Y &= 255;
    var u = fade(x), v = fade(y), a = P[X] + Y, b = P[X + 1] + Y;
    var l1 = grad(P[a], x, y) + u * (grad(P[b], x - 1, y) - grad(P[a], x, y));
    var l2 = grad(P[a + 1], x, y - 1) + u * (grad(P[b + 1], x - 1, y - 1) - grad(P[a + 1], x, y - 1));
    return l1 + v * (l2 - l1);
  }
  var D = Math.min(2, window.devicePixelRatio || 1), CEL = 12, W, H, cols, rows, F, NIV = 11;
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches, ult = 0, t0 = performance.now();
  function tam() {
    W = innerWidth; H = innerHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    cols = Math.ceil(W / CEL) + 1; rows = Math.ceil(H / CEL) + 1; F = new Float32Array(cols * rows);
  }
  function campo(t) {
    var k = 0, s = 1 / 520;
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
      var px = x * CEL * s, py = y * CEL * s;
      F[k++] = ruido(px + t * .018, py - t * .011) * .72 + ruido(px * 2.1 - t * .013 + 7.3, py * 2.1 + 3.1) * .28;
    }
  }
  function desenha(ms) {
    var t = (ms - t0) / 1000 + 40; campo(t);
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
    c.lineWidth = 1; c.lineJoin = 'round';
    for (var n = 0; n < NIV; n++) {
      var L = -.55 + n * .11;
      c.strokeStyle = n % 4 === 0 ? 'rgba(35,70,255,.20)' : 'rgba(35,70,255,.09)';
      c.beginPath();
      for (var y = 0; y < rows - 1; y++) for (var x = 0; x < cols - 1; x++) {
        var o = y * cols + x, a = F[o], b = F[o + 1], d = F[o + cols], e = F[o + cols + 1];
        var caso = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (e > L ? 2 : 0) | (d > L ? 1 : 0);
        if (caso === 0 || caso === 15) continue;
        var x0 = x * CEL, y0 = y * CEL;
        var top = x0 + CEL * (L - a) / (b - a), dir = y0 + CEL * (L - b) / (e - b);
        var bai = x0 + CEL * (L - d) / (e - d), esq = y0 + CEL * (L - a) / (d - a);
        switch (caso) {
          case 1: case 14: c.moveTo(x0, esq); c.lineTo(bai, y0 + CEL); break;
          case 2: case 13: c.moveTo(bai, y0 + CEL); c.lineTo(x0 + CEL, dir); break;
          case 3: case 12: c.moveTo(x0, esq); c.lineTo(x0 + CEL, dir); break;
          case 4: case 11: c.moveTo(top, y0); c.lineTo(x0 + CEL, dir); break;
          case 6: case 9: c.moveTo(top, y0); c.lineTo(bai, y0 + CEL); break;
          case 7: case 8: c.moveTo(x0, esq); c.lineTo(top, y0); break;
          case 5: c.moveTo(x0, esq); c.lineTo(top, y0); c.moveTo(bai, y0 + CEL); c.lineTo(x0 + CEL, dir); break;
          case 10: c.moveTo(top, y0); c.lineTo(x0 + CEL, dir); c.moveTo(x0, esq); c.lineTo(bai, y0 + CEL); break;
        }
      }
      c.stroke();
    }
  }
  function laco(ms) {
    requestAnimationFrame(laco);
    if (document.hidden || ms - ult < 42) return;
    ult = ms; desenha(ms);
  }
  tam(); desenha(t0);
  addEventListener('resize', function () { tam(); desenha(performance.now()); });
  if (!parado) requestAnimationFrame(laco);
})();
