/* Assistente de atendimento Sekron: triagem por botões antes do WhatsApp.
   Sem servidor. Para mudar o número, edite WHATSAPP abaixo. */
(function () {
  "use strict";
  var WHATSAPP = "5541998750995"; // DDI + DDD + número, só dígitos

  var SERVICOS = ["Portaria remota", "Identificação facial", "Monitoramento 24h", "Software condominial",
    "Vigilância armada", "Portaria 24 horas", "Vigia e ronda", "Limpeza e conservação", "Outro / não sei"];

  var FLUXOS = {
    orcamento: {
      label: "Quero um orçamento",
      passos: [
        { k: "servico", p: "Ótimo! Qual serviço você procura?", op: SERVICOS },
        { k: "local", p: "Para que tipo de local?", op: ["Condomínio", "Empresa", "Residência", "Evento", "Outro"] },
        { k: "nome", p: "Qual é o seu nome?", texto: "Seu nome" },
        { k: "cidade", p: "Em qual cidade e bairro?", texto: "Ex.: Curitiba, Batel" }
      ],
      msg: function (d) {
        return "Olá! Vim pelo site e quero um *orçamento*.\n• Serviço: " + d.servico + "\n• Local: " + d.local +
          "\n• Nome: " + d.nome + "\n• Cidade: " + d.cidade;
      }
    },
    cliente: {
      label: "Já sou cliente",
      passos: [
        { k: "assunto", p: "Certo! Sobre o que você precisa falar?", op: ["Suporte técnico", "Financeiro / boletos", "Falar com supervisor", "Outro assunto"] },
        { k: "nome", p: "Qual é o seu nome?", texto: "Seu nome" },
        { k: "local", p: "Qual condomínio ou empresa?", texto: "Nome do condomínio ou empresa" }
      ],
      msg: function (d) {
        return "Olá! Sou *cliente* e vim pelo site.\n• Assunto: " + d.assunto + "\n• Nome: " + d.nome + "\n• Condomínio/empresa: " + d.local;
      }
    },
    vagas: {
      label: "Trabalhe conosco",
      passos: [
        { k: "area", p: "Legal! Qual área te interessa?", op: ["Portaria", "Vigilância", "Limpeza", "Técnico / instalação", "Outra"] },
        { k: "nome", p: "Qual é o seu nome?", texto: "Seu nome" },
        { k: "cidade", p: "Em qual cidade você mora?", texto: "Sua cidade" }
      ],
      msg: function (d) {
        return "Olá! Vim pelo site e tenho interesse em *trabalhar na Sekron*.\n• Área: " + d.area + "\n• Nome: " + d.nome + "\n• Cidade: " + d.cidade;
      }
    },
    outro: {
      label: "Outro assunto",
      passos: [
        { k: "nome", p: "Qual é o seu nome?", texto: "Seu nome" },
        { k: "texto", p: "Em poucas palavras, como podemos ajudar?", texto: "Escreva sua mensagem" }
      ],
      msg: function (d) { return "Olá! Vim pelo site.\n• Nome: " + d.nome + "\n• Mensagem: " + d.texto; }
    }
  };

  var el, body, foot, estado;

  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function montar() {
    el = h("div", "sk-bot"); el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Atendimento Sekron"); el.hidden = true;
    var head = h("div", "sk-bot__head");
    var av = h("div", "sk-bot__av", "S");
    var t = h("div", "sk-bot__t"); t.appendChild(h("strong", null, "Atendimento Sekron")); t.appendChild(h("span", null, "Responde em minutos pelo WhatsApp"));
    var x = h("button", "sk-bot__x", "×"); x.type = "button"; x.setAttribute("aria-label", "Fechar"); x.onclick = fechar;
    head.appendChild(av); head.appendChild(t); head.appendChild(x);
    body = h("div", "sk-bot__body"); body.setAttribute("aria-live", "polite"); el.setAttribute("data-lenis-prevent", "");
    foot = h("div", "sk-bot__foot");
    el.appendChild(head); el.appendChild(body); el.appendChild(foot);
    document.body.appendChild(el);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !el.hidden) fechar(); });
  }

  function rolar() { body.scrollTop = body.scrollHeight; }
  function bot(txt) {
    var m = h("div", "sk-msg sk-msg--bot"); m.appendChild(h("span", "sk-dots")); body.appendChild(m); rolar();
    return new Promise(function (r) { setTimeout(function () { m.textContent = txt; rolar(); r(); }, 450); });
  }
  function eu(txt) { body.appendChild(h("div", "sk-msg sk-msg--eu", txt)); rolar(); }

  function opcoes(lista, cb) {
    foot.innerHTML = "";
    var w = h("div", "sk-ops");
    lista.forEach(function (o) {
      var b = h("button", "sk-op", o.label || o); b.type = "button";
      b.onclick = function () { foot.innerHTML = ""; eu(o.label || o); cb(o); };
      w.appendChild(b);
    });
    foot.appendChild(w);
  }

  function campo(ph, cb) {
    foot.innerHTML = "";
    var f = h("form", "sk-in"); var i = h("input"); i.placeholder = ph; i.required = true; i.maxLength = 120;
    var b = h("button", null, "Enviar"); b.type = "submit";
    f.appendChild(i); f.appendChild(b); foot.appendChild(f);
    f.onsubmit = function (e) { e.preventDefault(); var v = i.value.trim(); if (!v) return; foot.innerHTML = ""; eu(v); cb(v); };
    setTimeout(function () { i.focus(); }, 50);
  }

  function inicio() {
    body.innerHTML = ""; foot.innerHTML = ""; estado = { dados: {} };
    bot("Olá! 👋 Sou o assistente do Grupo Sekron.").then(function () { return bot("Como podemos ajudar?"); }).then(function () {
      opcoes(Object.keys(FLUXOS).map(function (k) { return { label: FLUXOS[k].label, k: k }; }), function (o) {
        estado.fluxo = FLUXOS[o.k]; estado.i = 0; passo();
      });
    });
  }

  function passo() {
    var f = estado.fluxo, p = f.passos[estado.i];
    if (!p) return fim();
    bot(p.p).then(function () {
      var seguir = function (v) { estado.dados[p.k] = v.label || v; estado.i++; passo(); };
      p.op ? opcoes(p.op, seguir) : campo(p.texto, seguir);
    });
  }

  function fim() {
    var txt = estado.fluxo.msg(estado.dados);
    var url = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(txt);
    bot("Perfeito, " + (estado.dados.nome || "").split(" ")[0] + "! Já deixei sua mensagem pronta. É só enviar no WhatsApp:").then(function () {
      foot.innerHTML = "";
      var a = h("a", "sk-wa", "Enviar no WhatsApp"); a.href = url; a.target = "_blank"; a.rel = "noopener";
      var r = h("button", "sk-re", "Recomeçar"); r.type = "button"; r.onclick = inicio;
      foot.appendChild(a); foot.appendChild(r);
    });
  }

  function abrir() {
    if (!el) montar();
    if (!el.hidden) return fechar();
    el.hidden = false; requestAnimationFrame(function () { el.classList.add("is-open"); });
    if (!estado) inicio();
  }
  function fechar() { el.classList.remove("is-open"); setTimeout(function () { el.hidden = true; }, 250); }

  // Todo link de WhatsApp do site abre o assistente antes.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (!a || a.classList.contains("sk-wa") || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); abrir();
  });
  window.SekronBot = { abrir: abrir };
})();
