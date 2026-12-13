/* Trabalhe conosco e Ouvidoria: os formulários abrem o WhatsApp com a mensagem pronta.
   Para trocar os números, edite WA_VAGAS e WA_OUVIDORIA. */
(function () {
  var WA_VAGAS = "5541986166693";     // RH / vagas
  var WA_OUVIDORIA = "5541998750995"; // ouvidoria (por enquanto, o WhatsApp principal)

  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }

  function mascara(input) {
    if (!input) return;
    input.addEventListener("input", function () {
      var d = input.value.replace(/\D/g, "").slice(0, 11);
      input.value = d.length > 6 ? "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(-4) : d.length > 2 ? "(" + d.slice(0, 2) + ") " + d.slice(2) : d;
    });
  }
  function marca(el, bad) { el.closest(".ct-field").classList.toggle("is-invalid", bad); return !bad; }
  function abrir(form, numero, linhas) {
    window.open("https://wa.me/" + numero + "?text=" + encodeURIComponent(linhas.join("\n")), "_blank", "noopener");
    if (window.sekronLead) window.sekronLead("formulario");
    $("[data-note]", form).hidden = true;
    $("[data-done]", form).hidden = false;
  }
  function limpaErro(form) {
    form.addEventListener("input", function (e) { var f = e.target.closest(".ct-field"); if (f) f.classList.remove("is-invalid"); });
  }

  /* ---------- Trabalhe conosco ---------- */
  var tc = $("#tcForm");
  if (tc) {
    var area = "Portaria";
    var vagaEscolhida = "";
    var chips = $$(".pg-chip", tc);
    function setArea(valor) {
      area = valor;
      chips.forEach(function (o) { var on = o.dataset.value === valor; o.classList.toggle("is-active", on); o.setAttribute("aria-checked", on); });
      $$("[data-only-area]", tc).forEach(function (f) { f.hidden = f.dataset.onlyArea !== area; });
    }
    chips.forEach(function (c) { c.addEventListener("click", function () { setArea(c.dataset.value); }); });

    /* Buscador de vagas. VAGAS DE EXEMPLO (genéricas): troque pela lista real do RH. */
    var VAGAS = [
      { cargo: "Porteiro(a) 12x36", area: "Portaria", local: "Curitiba, Água Verde", escala: "12x36 diurno", desc: "Controle de acesso de moradores, visitantes e entregas em condomínio residencial." },
      { cargo: "Porteiro(a) noturno", area: "Portaria", local: "Curitiba, Batel", escala: "12x36 noturno", desc: "Atendimento na portaria e rondas internas no período da noite." },
      { cargo: "Vigilante patrimonial", area: "Vigilância", local: "Curitiba, CIC", escala: "12x36", desc: "Vigilância em empresa. Necessário curso de vigilante e reciclagem em dia." },
      { cargo: "Vigilante armado", area: "Vigilância", local: "São José dos Pinhais", escala: "12x36 noturno", desc: "Posto em área industrial. Curso de vigilante, reciclagem e CNV em dia." },
      { cargo: "Vigia e ronda", area: "Vigia e ronda", local: "Curitiba, Boqueirão", escala: "12x36 noturno", desc: "Rondas preventivas a pé e de moto em condomínios da região." },
      { cargo: "Operador(a) de monitoramento", area: "Monitoramento", local: "Curitiba, Hauer (central)", escala: "12x36", desc: "Acompanhamento de câmeras e alarmes na central 24h e acionamento de equipes." },
      { cargo: "Auxiliar de limpeza", area: "Limpeza e conservação", local: "Curitiba, Centro", escala: "Segunda a sexta", desc: "Limpeza e conservação de áreas comuns em prédio comercial." },
      { cargo: "Zelador(a)", area: "Limpeza e conservação", local: "Curitiba, Portão", escala: "Segunda a sábado", desc: "Manutenção básica e conservação de condomínio residencial." },
      { cargo: "Assistente administrativo", area: "Administrativo", local: "Curitiba, Boqueirão (sede)", escala: "Comercial", desc: "Rotinas de escritório, atendimento a clientes e apoio ao RH." }
    ];
    var lista = $("#vgLista");
    if (lista) {
      var filtro = "Todas", termo = "";
      var areas = ["Todas"].concat(VAGAS.map(function (v) { return v.area; }).filter(function (a, i, arr) { return arr.indexOf(a) === i; }));
      var filtros = $("#vgFiltros");
      filtros.innerHTML = areas.map(function (a) { return '<button type="button" class="pg-chip' + (a === "Todas" ? " is-active" : "") + '" data-area="' + a + '">' + a + "</button>"; }).join("");
      function norm(t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
      function render() {
        var achadas = VAGAS.filter(function (v) {
          return (filtro === "Todas" || v.area === filtro) && (!termo || norm(v.cargo + " " + v.area + " " + v.local + " " + v.escala + " " + v.desc).indexOf(termo) > -1);
        });
        lista.innerHTML = achadas.map(function (v) {
          return '<article class="vg-card"><span class="vg-area">' + v.area + "</span><h3>" + v.cargo + '</h3><ul class="vg-meta"><li>' + v.local + "</li><li>" + v.escala + "</li></ul><p>" + v.desc +
            '</p><button type="button" class="vg-btn" data-vaga="' + VAGAS.indexOf(v) + '">Quero me candidatar</button></article>';
        }).join("");
        $("#vgTotal").textContent = achadas.length + (achadas.length === 1 ? " vaga encontrada" : " vagas encontradas");
        $("#vgVazio").hidden = achadas.length > 0;
      }
      filtros.addEventListener("click", function (e) {
        var b = e.target.closest(".pg-chip"); if (!b) return;
        filtro = b.dataset.area;
        $$(".pg-chip", filtros).forEach(function (o) { o.classList.toggle("is-active", o === b); });
        render();
      });
      $("#vgBusca").addEventListener("input", function (e) { termo = norm(e.target.value.trim()); render(); });
      function irProForm() { $("#topo").scrollIntoView({ behavior: "smooth" }); setTimeout(function () { tc.elements.nome.focus({ preventScroll: true }); }, 700); }
      lista.addEventListener("click", function (e) {
        var b = e.target.closest("[data-vaga]"); if (!b) return;
        var v = VAGAS[+b.dataset.vaga];
        vagaEscolhida = v.cargo + " (" + v.local + ")";
        setArea(v.area);
        var box = $("#vgEscolhida");
        box.innerHTML = "<span>Vaga: <strong>" + vagaEscolhida + '</strong></span><button type="button">Trocar</button>';
        box.hidden = false;
        irProForm();
      });
      $("#vgEscolhida").addEventListener("click", function (e) {
        if (!e.target.closest("button")) return;
        vagaEscolhida = ""; this.hidden = true;
        $("#vagas").scrollIntoView({ behavior: "smooth" });
      });
      var topo = $("[data-vg-topo]");
      if (topo) topo.addEventListener("click", function (e) { e.preventDefault(); irProForm(); });
      render();
    }
    mascara(tc.elements.celular);
    limpaErro(tc);
    tc.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = tc.elements, ok = true;
      ok = marca(f.nome, !f.nome.value.trim()) && ok;
      ok = marca(f.celular, f.celular.value.replace(/\D/g, "").length < 10) && ok;
      ok = marca(f.cidade, !f.cidade.value.trim()) && ok;
      $("#tcError").hidden = ok;
      if (!ok) { $(".is-invalid input", tc).focus(); return; }
      var l = ["Olá! Vim pelo site e tenho interesse em *trabalhar na Sekron*.", "*Área:* " + area].concat(vagaEscolhida ? ["*Vaga:* " + vagaEscolhida] : []).concat(["*Nome:* " + f.nome.value.trim(), "*Celular:* " + f.celular.value.trim(), "*Cidade/bairro:* " + f.cidade.value.trim()]);
      if (area === "Vigilância" && f.curso.value) l.push("*Curso de vigilante:* " + f.curso.value);
      if (f.mensagem.value.trim()) l.push("", f.mensagem.value.trim());
      l.push("", "Vou enviar meu currículo em PDF aqui na conversa.");
      abrir(tc, WA_VAGAS, l);
    });
  }

  /* ---------- Ouvidoria ---------- */
  var ov = $("#ovForm");
  if (ov) {
    var INTRO = {
      "Elogio": "Gostou do atendimento de alguém da nossa equipe? Conta pra gente.",
      "Sugestão": "Tem uma ideia para melhorar os nossos serviços? Queremos ouvir.",
      "Reclamação": "Algo não saiu como deveria? Conte o que aconteceu que a gente resolve.",
      "Denúncia": "Relate com o máximo de detalhes. Se preferir, não se identifique."
    };
    var tipo = "Elogio";
    var tabs = $$(".ct-tab", ov);
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        tipo = t.dataset.tipo;
        tabs.forEach(function (o) { var on = o === t; o.classList.toggle("is-active", on); o.setAttribute("aria-selected", on); });
        $("#ovIntro").textContent = INTRO[tipo];
      });
    });
    var anon = ov.elements.anonimo;
    anon.addEventListener("change", function () { $$("[data-ident]", ov).forEach(function (f) { f.hidden = anon.checked; }); });
    mascara(ov.elements.celular);
    limpaErro(ov);
    ov.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = ov.elements;
      var ok = marca(f.mensagem, !f.mensagem.value.trim());
      $("#ovError").hidden = ok;
      if (!ok) { f.mensagem.focus(); return; }
      var l = ["Olá! Vim pelo site. *Ouvidoria Sekron*", "*Tipo:* " + tipo];
      if (anon.checked) l.push("*Identificação:* prefiro não me identificar");
      else {
        if (f.nome.value.trim()) l.push("*Nome:* " + f.nome.value.trim());
        if (f.celular.value.trim()) l.push("*Celular:* " + f.celular.value.trim());
      }
      if (f.perfil.value) l.push("*Sou:* " + f.perfil.value);
      if (f.local.value.trim()) l.push("*Local:* " + f.local.value.trim());
      l.push("", f.mensagem.value.trim());
      abrir(ov, WA_OUVIDORIA, l);
    });
  }
})();
