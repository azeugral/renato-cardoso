/* Hero do Renato: "de olho aberto e vendo tudo". Uma linha de leitura varre o quadro de cima a baixo,
   revela a próxima peça. */
(function () {
  var tela = document.getElementById('rrTela'); if (!tela) return;
  var imgs = [].slice.call(tela.querySelectorAll('img'));
  var scan = tela.querySelector('.rr-scan'), leg = document.getElementById('rrLeg'), num = document.getElementById('rrN');
  var DUR = 1600, CICLO = 6200, i = 0, n = imgs.length;
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  imgs.forEach(function (im) { im.decode && im.decode().catch(function () {}); });
  if (parado) return;
  /* abertura: a linha lê a primeira peça */
  scan.classList.add('vai');
  setTimeout(function () { scan.classList.remove('vai'); }, DUR + 350);
  function troca() {
    if (document.hidden) return;
    var velha = imgs[i]; i = (i + 1) % n; var nova = imgs[i];
    leg.classList.add('muda');
    setTimeout(function () { leg.textContent = nova.dataset.leg; num.textContent = '0' + (i + 1) + ' / 0' + n; leg.classList.remove('muda'); }, 350);
    nova.classList.add('entra'); void scan.offsetWidth; scan.classList.add('vai');
    setTimeout(function () { velha.classList.remove('on'); nova.classList.remove('entra'); nova.classList.add('on'); scan.classList.remove('vai'); }, DUR + 40);
  }
  setTimeout(function () { setInterval(troca, CICLO); }, 300);
})();
