/* Google Analytics 4 (gtag.js) do Grupo Sekron.
   Só liga para quem clicou em "Aceitar" no aviso de cookies (LGPD). Com "Só os essenciais", nada é carregado.
   Marca como "generate_lead" o clique no WhatsApp ou no telefone e o envio de formulário válido. */
(function () {
  'use strict';
  var ID = ''; // ID de medição do GA4 (começa com G-). Vazio = Analytics desligado.
  if (!/^G-[A-Z0-9]+$/.test(ID)) return;

  var ligado = false;
  function ligar() {
    if (ligado) return; ligado = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID); // já envia o page_view (o site não tem rotas no navegador: cada página é um carregamento)
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }
  function escolha() { try { return localStorage.getItem('sekron_cookies'); } catch (e) { return null; } }

  if (escolha() === 'todos') ligar();
  // escolha feita agora no aviso de cookies (js/cookies.js avisa por este evento)
  window.addEventListener('sekron:cookies', function (e) { if (e.detail === 'todos') ligar(); });

  // generate_lead: quando a pessoa sai de fato para o WhatsApp (botão final do chat, link direto ou formulário válido)
  // ou liga. Clicar num botão que só abre o chat do Maurício não conta.
  function lead(metodo) { if (ligado) window.gtag('event', 'generate_lead', { method: metodo }); }
  window.sekronLead = lead; // chamado pelos formulários (js/main.js e js/paginas.js) depois de validar
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href');
    if (/wa\.me\/|api\.whatsapp\.com/.test(h)) {
      if (!window.SekronBot || a.classList.contains('sk-wa') || a.hasAttribute('data-wa-direto')) lead('whatsapp');
    } else if (/^tel:/.test(h)) lead('telefone');
  }, true);
})();
