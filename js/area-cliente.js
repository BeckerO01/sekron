/* Área do cliente: manda o celular direto para a loja certa.
   iPhone/iPad -> App Store | Android -> Google Play | Computador -> mostra os dois com QR code. */
(function () {
  var IOS = 'https://apps.apple.com/br/app/sekron-condom%C3%ADnios/id1444550892';
  var ANDROID = 'https://play.google.com/store/apps/details?id=com.vds.vidadesindicosekron';

  var ua = navigator.userAgent || '';
  // iPad novo se apresenta como Mac: detecta pelo toque.
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var os = isIOS ? 'ios' : isAndroid ? 'android' : 'desktop';

  var $ = function (id) { return document.getElementById(id); };
  if (!$('acCard')) return;

  if (os === 'desktop') {
    var qr = function (url) { return 'https://api.qrserver.com/v1/create-qr-code/?size=264x264&margin=0&data=' + encodeURIComponent(url); };
    $('acIosQr').src = qr(IOS);
    $('acAndroidQr').src = qr(ANDROID);
    return;
  }

  // Celular: mostra só a loja do aparelho e redireciona sozinho.
  document.documentElement.classList.add('is-mobile');
  document.querySelector('[data-store="' + (os === 'ios' ? 'android' : 'ios') + '"]').hidden = true;
  var msg = $('acRedirect');
  msg.textContent = 'Abrindo a ' + (os === 'ios' ? 'App Store' : 'Google Play') + '... Se não abrir, toque no botão abaixo.';
  msg.hidden = false;
  // ?ficar na URL desliga o redirecionamento (para revisar a página no celular).
  if (/[?&]ficar\b/.test(location.search)) return;
  location.replace(os === 'ios' ? IOS : ANDROID);
})();
