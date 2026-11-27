/* Hero do Renato: "de olho aberto e vendo tudo". Uma linha de leitura varre o quadro de cima a baixo,
   revela a próxima peça e acende as etiquetas da técnica quando passa por cada ponto. */
(function () {
  var tela = document.getElementById('rrTela'); if (!tela) return;
  var imgs = [].slice.call(tela.querySelectorAll('img')), grupos = [].slice.call(tela.querySelectorAll('.rr-rots'));
  var scan = tela.querySelector('.rr-scan'), leg = document.getElementById('rrLeg'), num = document.getElementById('rrN');
  var DUR = 1600, CICLO = 6200, i = 0, n = imgs.length;
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function suave(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function acende(g, atraso) {
    [].forEach.call(g.querySelectorAll('.rr-r'), function (r) {
      var y = parseFloat(r.style.getPropertyValue('--y')) / 100;
      /* acha o instante em que a linha (com a mesma curva do CSS, aproximada) passa por y */
      var t = 0; while (t < 1 && suave(t) < y) t += .01;
      setTimeout(function () { r.classList.add('vis'); }, atraso + t * DUR);
    });
  }
  function apaga(g) { [].forEach.call(g.querySelectorAll('.rr-r'), function (r) { r.classList.remove('vis'); }); }
  imgs.forEach(function (im) { im.decode && im.decode().catch(function () {}); });
  if (parado) { [].forEach.call(grupos[0].querySelectorAll('.rr-r'), function (r) { r.classList.add('vis'); }); return; }
  /* abertura: a linha lê a primeira peça */
  scan.classList.add('vai'); acende(grupos[0], 300);
  setTimeout(function () { scan.classList.remove('vai'); }, DUR + 350);
  function troca() {
    if (document.hidden) return;
    var velha = imgs[i], gv = grupos[i]; i = (i + 1) % n; var nova = imgs[i];
    apaga(gv);
    leg.classList.add('muda');
    setTimeout(function () { leg.textContent = nova.dataset.leg; num.textContent = '0' + (i + 1) + ' / 0' + n; leg.classList.remove('muda'); }, 350);
    nova.classList.add('entra'); void scan.offsetWidth; scan.classList.add('vai');
    acende(grupos[i], 0);
    setTimeout(function () { velha.classList.remove('on'); nova.classList.remove('entra'); nova.classList.add('on'); scan.classList.remove('vai'); }, DUR + 40);
  }
  setTimeout(function () { setInterval(troca, CICLO); }, 300);
})();
