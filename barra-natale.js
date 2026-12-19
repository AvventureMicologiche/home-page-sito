/* LA BARRA DI NATALE DEL LIBRO, come quella del Corriere (17/12/2026, scheda 157, passata dalla «Promo libro 4»).
   Mockup in claudio\promo-libro\barra-natale\mockup.html, sua scelta «A, come il Corriere» (titolo in Georgia).

   COSA FA
   - Una barra rossa fissa in fondo allo schermo: a sinistra il giallo che gira (lo stesso libro 3D della scheda della
     mappa), «Questo Natale, regala un giallo», il titolo «A funghi con delitto», al computer largo una riga del libro,
     il prezzo grande in oro e il tasto «SU AMAZON». La × la chiude.
   - FINO AL 25/12/2026 alle 23:59 (FINE). Dopo non fa più niente e tornano da sole le cose di prima: la striscia del
     libro nelle pagine funghi e nella home, la scheda del libro sulla mappa, l'anteprima della home.
   - DOVE: in TUTTE le pagine del sito (la riga <script> sta nella testata, lib-testata.js; le pagine già fatte la
     prendono da barra-natale-pagine.js), sulla mappa (index.html; la fa uscire uscita-libro.js nel momento della sua
     scheda, che quei giorni non esce) e nella home (repo home-page-sito, una COPIA UGUALE di questo file).
   - QUANDO: nelle pagine e nella home 2,5 s dopo l'apertura, a ogni pagina, finché non la si chiude. Chiusa con la ×
     non torna per 24 ore (localStorage «barraNataleChiusa»; la home ha il suo, è un altro dominio).
   - Mai: browser automatici, dentro un iframe (le pagine funghi incorporano la mappa). ?anteprima=1 la fa uscire
     comunque, subito (prove).
   - Le pagine: in fondo alla pagina uno spazio alto come la barra, così il piede si legge ancora. Nelle pagine funghi
     la striscia del libro (.fg-giallo di funghi/fungo-del-mese.js) si nasconde fino a FINE: le due insieme no.

   GA4 (parametro «da»: mappa | home | funghi | pagine): barra_natale (uscita), barra_natale_amazon (clic verso Amazon,
   dal libro, dal titolo o dal tasto), barra_natale_chiusa.
   ⚠️ PREZZO: quello che si legge sulla pagina Amazon, 10,39 € (suo, 17/12; KDP dice 9,99). Se cambia, lo dice lui.
   Classi e id col prefisso bn- (mai nomi generici: la scheda del 27/11 si era stirata per classi uguali alla vetrina).
   Da togliere dopo il 25/12: questo file, la riga in lib-testata.js e nelle pagine (node .github/scripts/
   barra-natale-pagine.js --togli), la riga in index.html e il ramo «BARRA» di uscita-libro.js. */
(function () {
  var FINE = Date.parse('2026-12-25T23:59:59+01:00');
  var PREZZO = '10,39';                                         // quello che si vede su Amazon, detto da lui il 17/12
  var AMAZON = 'https://www.amazon.it/dp/B0HSZ41P8S';
  var forza = /[?&]anteprima=1/.test(location.search);
  if (Date.now() > FINE && !forza) return;

  var HOME = /(^|\.)avventuremicologiche\.it$/.test(location.hostname) && !/^precipitazioni\./.test(location.hostname)
    || !!document.querySelector('.striscia-libro');            // la home (anche in locale)
  var MAPPA = !HOME && !document.querySelector('header.tB') && !!document.getElementById('map');
  var DA = MAPPA ? 'mappa' : HOME ? 'home' : /^\/funghi(\/|$)/.test(location.pathname) ? 'funghi' : 'pagine';
  var IMG = HOME ? 'immagini/libro/' : '/data/vetrine/';
  var COP = IMG + (HOME ? 'copertina-500.webp' : 'libro-copertina.webp'), DORSO = IMG + (HOME ? 'dorso.webp' : 'libro-dorso.webp');
  var CHIAVE = 'barraNataleChiusa', ORE = 24;

  function conta(n) { try { if (typeof gtag === 'function') gtag('event', n, { da: DA }); } catch (e) {} }
  function chiusaDaPoco() { try { return Date.now() - (+localStorage.getItem(CHIAVE) || 0) < ORE * 36e5; } catch (e) { return false; } }
  var vietata = false;
  try { vietata = !forza && (navigator.webdriver || window.self !== window.top); } catch (e) { vietata = true; }

  var css = document.createElement('style');
  css.id = 'bn-css';
  css.textContent =
    // fino al 25/12 la striscia del libro delle pagine funghi lascia il posto alla barra
    '.fg-giallo{display:none !important}' +
    '#bn-barra{position:fixed;left:0;right:0;bottom:0;z-index:9000;box-sizing:border-box;color:#fff;font-family:"Segoe UI",-apple-system,Arial,sans-serif;' +
      'background:radial-gradient(120% 140% at 50% 0%,#b8101e 0%,#a4000f 55%,#8a000c 100%);box-shadow:0 -4px 16px rgba(0,0,0,.28);' +
      'padding-bottom:env(safe-area-inset-bottom);transform:translateY(110%);transition:transform .55s cubic-bezier(.2,.8,.2,1);text-align:left}' +
    '#bn-barra.bn-su{transform:none}#bn-barra.bn-via{transform:translateY(110%)}' +
    '#bn-barra *{box-sizing:border-box}' +
    // sulla mappa: staccata dai bordi e coi bordi tondi, come la scheda del libro che sostituisce
    '#bn-barra.bn-mappa{left:10px;right:10px;z-index:1200;border-radius:12px;padding-bottom:0;box-shadow:0 8px 26px rgba(0,0,0,.38);opacity:0;transform:translateY(14px);transition:opacity .5s,transform .5s cubic-bezier(.2,.8,.2,1)}' +
    '#bn-barra.bn-mappa.bn-su{opacity:1;transform:none}#bn-barra.bn-mappa.bn-via{opacity:0;transform:translateY(14px);pointer-events:none}' +
    'body.modo-boschi #bn-barra.bn-mappa,body.modo-radar #bn-barra.bn-mappa,body.modo-prev #bn-barra.bn-mappa,body.sat-on #bn-barra.bn-mappa{display:none !important}' +
    '#bn-barra .bn-in{display:flex;align-items:center;justify-content:center;gap:38px;height:150px;padding:0 70px}' +
    '#bn-barra .bn-x{position:absolute;top:12px;right:16px;width:36px;height:36px;border:0;margin:0;background:transparent;color:#fff;font:300 38px/36px Arial,sans-serif;cursor:pointer;padding:0;opacity:.9;z-index:2}' +
    '#bn-barra .bn-x::before{content:"";position:absolute;inset:-8px}#bn-barra .bn-x:hover{opacity:1}' +
    '#bn-barra .bn-txt{display:block;min-width:0;color:#fff;text-decoration:none}' +
    '#bn-barra .bn-kick{display:block;font-size:13px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#ffd47a;margin:0 0 4px;line-height:1.3}' +
    '#bn-barra .bn-tit{display:block;margin:0;font:700 44px/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.01em;color:#fff;white-space:nowrap}' +
    '#bn-barra .bn-riga{display:block;font-size:16px;line-height:1.35;margin-top:7px;color:#fff;opacity:.95;max-width:470px}' +
    // il giallo che gira (gli stessi CSS della scheda del libro, uscita-libro.js)
    '#bn-barra .bn-lb{position:relative;display:block;flex:none;height:124px;aspect-ratio:5/8;perspective:700px;filter:drop-shadow(0 5px 8px rgba(0,0,0,.55))}' +
    '@keyframes bnGira{0%,100%{transform:rotateY(42deg) rotateX(3deg)}50%{transform:rotateY(16deg) rotateX(1deg)}}' +
    '#bn-barra .bn-l3{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateY(32deg) rotateX(3deg)}' +
    '@media (prefers-reduced-motion:no-preference){#bn-barra .bn-l3{animation:bnGira 7s ease-in-out infinite}}' +
    '#bn-barra .bn-lf,#bn-barra .bn-ld,#bn-barra .bn-lr{position:absolute;top:0;height:100%}' +
    '#bn-barra .bn-lf{left:0;width:100%;background:#ecb91a url(' + COP + ') center/100% 100% no-repeat;border-radius:1px 2px 2px 1px}' +
    '#bn-barra .bn-lf::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.28) 0,rgba(255,255,255,.18) 2%,rgba(255,255,255,0) 8%,rgba(0,0,0,.12) 100%)}' +
    '#bn-barra .bn-ld{left:0;background:#b98f12 url(' + DORSO + ') center/100% 100% no-repeat;filter:brightness(.7)}' +
    '#bn-barra .bn-lr{left:0;width:100%;background:#b98f12;box-shadow:3px 5px 9px rgba(0,0,0,.45)}' +
    // il prezzo grande e il tasto
    '#bn-barra .bn-giu{display:contents}' +
    '#bn-barra .bn-prezzo{display:flex;align-items:flex-start;color:#f7c93a;font-family:Georgia,"Times New Roman",serif;font-weight:700;line-height:.8;flex:none}' +
    '#bn-barra .bn-prezzo .e{font-size:96px;letter-spacing:-.03em}#bn-barra .bn-prezzo .c{font-size:48px;margin-left:1px;padding-top:5px}' +
    '#bn-barra .bn-prezzo .eu{font-size:34px;margin-left:3px;padding-top:7px}' +
    '#bn-barra .bn-btn{flex:none;display:inline-block;padding:14px 42px;border-radius:4px;background:#f7c93a;color:#111;font-size:24px;font-weight:800;letter-spacing:.03em;' +
      'line-height:1.2;text-decoration:none;box-shadow:0 3px 0 #b8890c;white-space:nowrap}' +
    '#bn-barra .bn-btn:hover{background:#ffd75a}#bn-barra .bn-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #b8890c}' +
    // computer piccolo e tablet: via la riga, poi tutto più piccolo
    '@media (max-width:1199px){#bn-barra .bn-riga{display:none}#bn-barra .bn-in{gap:28px}#bn-barra .bn-tit{font-size:38px}}' +
    '@media (max-width:899px){#bn-barra .bn-in{gap:18px;height:112px;padding:0 52px 0 20px}#bn-barra .bn-lb{height:92px}#bn-barra .bn-kick{font-size:11.5px;letter-spacing:.1em}' +
      '#bn-barra .bn-tit{font-size:28px}#bn-barra .bn-prezzo .e{font-size:60px}#bn-barra .bn-prezzo .c{font-size:30px;padding-top:3px}#bn-barra .bn-prezzo .eu{font-size:22px;padding-top:4px;margin-left:2px}' +
      '#bn-barra .bn-btn{font-size:18px;padding:11px 22px}#bn-barra .bn-x{top:6px;right:8px}}' +
    // telefono: su due righe, il libro a sinistra
    '@media (max-width:720px){#bn-barra .bn-in{display:grid;grid-template-columns:58px 1fr;grid-template-rows:auto auto;column-gap:16px;row-gap:8px;height:auto;padding:12px 30px 12px 16px;justify-content:stretch;align-items:center}' +
      '#bn-barra .bn-lb{grid-row:1 / span 2;height:92px;justify-self:center}#bn-barra .bn-kick{font-size:10.5px;letter-spacing:.1em;margin-bottom:2px}' +
      '#bn-barra .bn-tit{font-size:min(23px,6.3vw)}#bn-barra .bn-giu{display:flex;align-items:center;gap:14px}' +
      '#bn-barra .bn-prezzo .e{font-size:44px}#bn-barra .bn-prezzo .c{font-size:22px;padding-top:2px}#bn-barra .bn-prezzo .eu{font-size:16px;padding-top:3px;margin-left:2px}' +
      '#bn-barra .bn-btn{padding:9px 16px;font-size:16px}#bn-barra .bn-x{top:3px;right:2px;width:28px;height:28px;font-size:28px;line-height:28px}}' +
    '@media (max-width:400px){#bn-barra .bn-kick{font-size:10px;letter-spacing:.05em}}' +   // a 360 sulla mappa (barra larga 340) «GIALLO» andava a capo
    // telefono girato: una riga sola e bassa, se no copre un terzo dello schermo
    '@media (max-height:500px) and (min-width:560px){#bn-barra .bn-in{display:flex;height:84px;gap:18px;padding:0 50px 0 18px}#bn-barra .bn-lb{grid-row:auto;height:68px}' +
      '#bn-barra .bn-kick{font-size:10.5px;margin-bottom:2px}#bn-barra .bn-tit{font-size:26px}#bn-barra .bn-riga{display:none}#bn-barra .bn-giu{display:contents}' +
      '#bn-barra .bn-prezzo .e{font-size:46px}#bn-barra .bn-prezzo .c{font-size:23px;padding-top:2px}#bn-barra .bn-prezzo .eu{font-size:17px;padding-top:3px;margin-left:2px}' +
      '#bn-barra .bn-btn{padding:9px 18px;font-size:16px}#bn-barra .bn-x{top:4px;right:6px;width:30px;height:30px;font-size:30px;line-height:30px}}';
  (document.head || document.documentElement).appendChild(css);

  function libro() {
    return '<a class="bn-lb" href="' + AMAZON + '" target="_blank" rel="noopener" aria-label="A funghi con delitto su Amazon"><span class="bn-l3">' +
      '<span class="bn-lr" style="transform:translateZ(-4px)"></span>' +
      '<span class="bn-ld" style="width:8px;transform:translateX(-50%) rotateY(-90deg)"></span>' +
      '<span class="bn-lf" style="transform:translateZ(4px)"></span></span></a>';
  }
  function prezzo() {
    var p = PREZZO.split(',');
    return '<span class="bn-prezzo" aria-label="' + PREZZO + ' euro"><span class="e">' + p[0] + '</span><span class="c">,' + (p[1] || '00') + '</span><span class="eu">€</span></span>';
  }

  var o, spazio, giro, opz = {};
  function apri(op) {
    if (o || vietata || (chiusaDaPoco() && !forza) || (Date.now() > FINE && !forza)) return false;
    opz = op || {};
    o = document.createElement('div'); o.id = 'bn-barra'; if (MAPPA) o.className = 'bn-mappa';
    o.setAttribute('role', 'complementary'); o.setAttribute('aria-label', 'Il nostro libro, idea regalo');
    o.innerHTML = '<button class="bn-x" type="button" aria-label="Chiudi">×</button><div class="bn-in">' + libro() +
      '<a class="bn-txt" href="' + AMAZON + '" target="_blank" rel="noopener"><span class="bn-kick">Questo Natale, regala un giallo</span>' +
        '<span class="bn-tit">A funghi con delitto</span>' +
        '<span class="bn-riga">Il nostro giallo tra i funghi: vent’anni di amicizia, troppi segreti e una cena finita male.</span></a>' +
      '<span class="bn-giu">' + prezzo() + '<a class="bn-btn" href="' + AMAZON + '" target="_blank" rel="noopener">SU AMAZON</a></span></div>';
    o.querySelector('.bn-x').onclick = function (e) { e.stopPropagation(); chiudi(); };
    o.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { conta('barra_natale_amazon'); }); });
    document.body.appendChild(o);
    if (!MAPPA) { spazio = document.createElement('div'); spazio.id = 'bn-spazio'; spazio.setAttribute('aria-hidden', 'true'); document.body.appendChild(spazio); }
    colloca(); giro = setInterval(colloca, 700);
    requestAnimationFrame(function () { requestAnimationFrame(function () { o && o.classList.add('bn-su'); }); });
    conta('barra_natale');
    return true;
  }
  // sulla mappa il posto lo dice uscita-libro.js (quello della sua scheda); nelle pagine solo lo spazio in fondo
  function colloca() {
    if (!o) return;
    if (opz.posto) { var p = opz.posto() || {}; o.style.bottom = (p.bottom || 0) + 'px'; o.style.visibility = p.nascosta ? 'hidden' : ''; }
    if (spazio) spazio.style.height = o.offsetHeight + 'px';
  }
  function chiudi() {
    if (!o) return;
    conta('barra_natale_chiusa'); clearInterval(giro);
    try { if (!forza) localStorage.setItem(CHIAVE, String(Date.now())); } catch (e) {}
    o.classList.add('bn-via');
    var x = o, s = spazio; o = null; spazio = null;
    setTimeout(function () { x.remove(); s && s.remove(); }, 600);
    if (opz.chiusa) opz.chiusa();
  }

  // per uscita-libro.js (la mappa): BarraNatale.attiva() dice se la barra uscirà, apri() la fa uscire
  window.BarraNatale = { attiva: function () { return !vietata && (forza || (Date.now() <= FINE && !chiusaDaPoco())); }, apri: apri };
  addEventListener('resize', colloca);

  if (MAPPA) return;                                            // sulla mappa aspetta uscita-libro.js
  function parti() {
    var s = 0, t = setInterval(function () {
      if (document.visibilityState === 'hidden') return;
      if (++s >= (forza ? 1 : 5)) { clearInterval(t); apri(); }
    }, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', parti); else parti();
})();
