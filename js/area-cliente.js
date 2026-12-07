/* Área do cliente: o cliente escolhe o app e vai para a loja certa.
   iPhone/iPad -> App Store | Android -> Google Play | Computador -> os dois botões com QR code.
   Para trocar apps/links, edite só a lista APPS. */
(function () {
  var APPS = [
    {
      id: 'condominios',
      nome: 'Sekron Condomínios',
      sub: 'Moradores e síndicos',
      desc: 'Reserve áreas comuns, fale com o síndico e receba os avisos do seu condomínio.',
      icone: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
      ios: 'https://apps.apple.com/br/app/sekron-condom%C3%ADnios/id1444550892',
      android: 'https://play.google.com/store/apps/details?id=com.vds.vidadesindicosekron',
      web: 'https://app.gruposekron.com/'
    },
    {
      id: 'portaria',
      nome: 'Sekron Portaria',
      sub: 'Portaria remota e acessos',
      desc: 'Libere visitantes e acompanhe os acessos da portaria pelo celular.',
      icone: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 12h.01M12 3v18"/>',
      ios: 'https://apps.apple.com/br/app/sekron-portaria/id6744715907',
      android: 'https://play.google.com/store/apps/details?id=sekronportariar.com',
      web: ''
    },
    {
      id: 'sat',
      nome: 'Sekron SAT',
      sub: 'Rastreamento de veículos',
      desc: 'Acompanhe a localização de veículos, pessoas e objetos em tempo real.',
      icone: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
      ios: 'https://apps.apple.com/br/app/sekron-sat/id1442116465',
      android: 'https://play.google.com/store/apps/details?id=com.gruposekron.mobile',
      web: ''
    }
  ];

  var ua = navigator.userAgent || '';
  // iPad novo se apresenta como Mac: detecta pelo toque.
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var os = isIOS ? 'ios' : isAndroid ? 'android' : 'desktop';
  if (os !== 'desktop') document.documentElement.classList.add('is-mobile');

  var $ = function (id) { return document.getElementById(id); };
  var step1 = $('acStep1'), step2 = $('acStep2'), options = $('acOptions');
  if (!step1) return;
  // ?ficar na URL desliga o redirecionamento (para revisar a página no celular).
  var ficar = /[?&]ficar\b/.test(location.search);

  function qr(url) {
    return 'https://api.qrserver.com/v1/create-qr-code/?size=264x264&margin=0&data=' + encodeURIComponent(url);
  }

  APPS.forEach(function (a) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ac-option';
    b.innerHTML =
      '<span class="ac-option-icon"><svg viewBox="0 0 24 24" aria-hidden="true">' + a.icone + '</svg></span>' +
      '<span class="ac-option-text"><strong>' + a.nome + '</strong><small>' + a.sub + '</small></span>' +
      '<span class="ac-option-arrow" aria-hidden="true">→</span>';
    b.addEventListener('click', function () { escolher(a); });
    options.appendChild(b);
  });

  function escolher(a) {
    // Celular: vai direto para a loja do aparelho.
    if (os !== 'desktop' && !ficar) { location.href = os === 'ios' ? a.ios : a.android; return; }

    $('acAppName').textContent = a.nome;
    $('acAppDesc').textContent = a.desc;
    $('acIos').href = a.ios;
    $('acAndroid').href = a.android;
    $('acWeb').hidden = !a.web;
    if (a.web) $('acWeb').href = a.web;
    document.querySelector('[data-store="ios"]').hidden = os === 'android';
    document.querySelector('[data-store="android"]').hidden = os === 'ios';
    if (os === 'desktop') { $('acIosQr').src = qr(a.ios); $('acAndroidQr').src = qr(a.android); }
    step1.hidden = true;
    step2.hidden = false;
  }

  $('acBack').addEventListener('click', function () { step2.hidden = true; step1.hidden = false; });
})();
