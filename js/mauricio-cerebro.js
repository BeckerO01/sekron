/* =====================================================================
   CÉREBRO DO MAURÍCIO  (100% próprio: roda no navegador, sem API e sem internet)
   - Conversa: apelido ("pode te chamar de Maumau?"), nome da pessoa, small talk,
     hora/data, contas, piadas, sentimentos, "sim/não" depois de uma pergunta dele.
   - Memória: lembra o nome de quem conversa, o apelido que deram a ele e o assunto.
   - Busca no site: quando a pergunta não está no roteiro, procura a resposta no
     conteúdo do site (js/mauricio-base.js, gerado pelo agente treinador) e mostra
     o trecho + link da página. NUNCA inventa preço, prazo ou número.
   Usado por js/atendimento.js (que tem as respostas prontas e a triagem do WhatsApp).
   ===================================================================== */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : this;

  /* ---------------- Texto ---------------- */
  function norm(s) {
    return (" " + String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim() + " ");
  }
  var PARADAS = {};
  ("a o as os um uma uns umas de do da dos das d em no na nos nas num numa por pelo pela pelos pelas para pra pro pros pras " +
   "e ou mas que se ja nao sim eu tu ele ela nos voces voce vc vcs me te lhe meu minha seu sua seus suas teu tua isso isto " +
   "aquilo esse essa este esta estes estas esses essas aqui ai la como qual quais quem onde quando ter tem tenho temos tinha " +
   "ser sou e era foi sao estou esta estao tava ta to vou vai faz fazer fazem com sem sobre ate mais muito muita pouco tambem so " +
   "entao algum alguma alguns algumas todo toda todos todas cada outro outra mesmo gostaria queria quero saber poderia pode posso " +
   "preciso favor ola oi bom boa dia tarde noite tudo bem obrigado obrigada sekron grupo site").split(" ").forEach(function (p) { PARADAS[p] = 1; });

  // "Raiz" simples do português: portaria/porteiros/porteiro -> port..., câmeras -> camer...
  var SUFIXOS = ["amente", "mente", "acoes", "icoes", "coes", "cao", "oes", "aes", "ais", "eis", "ois", "idades", "idade", "ismo",
    "istas", "ista", "ivos", "ivas", "ivo", "iva", "ando", "endo", "indo", "ados", "adas", "ado", "ada", "idos", "idas", "ido", "ida",
    "eiros", "eiras", "eiro", "eira", "arias", "aria", "ar", "er", "ir", "os", "as", "es", "s", "o", "a", "e"];
  function raiz(w) {
    if (w.length <= 3) return w;
    for (var i = 0; i < SUFIXOS.length; i++) {
      var s = SUFIXOS[i];
      if (w.length - s.length >= 4 && w.slice(-s.length) === s) return w.slice(0, -s.length);
    }
    return w;
  }
  function palavras(s) {
    return norm(s).trim().split(" ").filter(function (w) { return w && !PARADAS[w] && (w.length > 1 || /\d/.test(w)); });
  }
  function raizes(s) { return palavras(s).map(raiz); }

  // Sinônimos: quem pergunta usa palavras diferentes das do site.
  var GRUPOS = [
    "preco valor custo custa cobra orcamento cotacao mensalidade investimento proposta",
    "porteiro portaria recepcao recepcionista guarita controlador",
    "vigilante vigilancia seguranca guarda segurança",
    "vigia ronda rondas patrulha",
    "camera cameras cftv video monitoramento monitorar imagens",
    "alarme alarmes sensor sensores disparo",
    "condominio condominios predio edificio residencial apartamento",
    "empresa empresas negocio comercio loja firma industria comercial",
    "trabalho emprego vaga vagas curriculo trabalhar contratando oportunidade carreira",
    "limpeza faxina conservacao zeladoria higienizacao",
    "telefone contato whatsapp ligar numero zap celular falar",
    "endereco localizacao sede base bases fica localizada",
    "funcionario funcionarios colaborador colaboradores empregado equipe",
    "app aplicativo software sistema plataforma",
    "facial rosto biometria reconhecimento acesso",
    "anos historia experiencia fundada tradicao familia mercado",
    "evento eventos festa casamento show formatura confraternizacao acao",
    "arma armada armado armados",
    "remota remoto distancia virtual",
    "cliente clientes contratante",
    "ouvidoria reclamacao denuncia sugestao elogio",
    "cookies cookie privacidade dados lgpd",
    "senha login entrar acesso conta",
    "tutorial tutoriais treinamento treinamentos curso cursos video videos aula",
    "natal outubro rosa maio amarelo campanha"
  ];
  var SINON = {};
  GRUPOS.forEach(function (g) {
    var rs = g.split(" ").map(raiz);
    rs.forEach(function (r) { SINON[r] = (SINON[r] || []).concat(rs.filter(function (x) { return x !== r; })); });
  });

  /* ---------------- Busca no conteúdo do site (BM25) ---------------- */
  var IDX = null;
  function indice() {
    if (IDX) return IDX;
    var base = W.MauricioBase, docs = [], df = {}, soma = 0;
    if (!base || !base.trechos) return null;
    base.trechos.forEach(function (t) {
      var toks = raizes(t.t + " " + t.t + " " + t.x), tf = {};
      toks.forEach(function (r) { tf[r] = (tf[r] || 0) + 1; });
      Object.keys(tf).forEach(function (r) { df[r] = (df[r] || 0) + 1; });
      soma += toks.length; docs.push({ d: t, tf: tf, n: toks.length });
    });
    var N = docs.length, idf = {};
    Object.keys(df).forEach(function (r) { idf[r] = Math.log(1 + (N - df[r] + 0.5) / (df[r] + 0.5)); });
    IDX = { docs: docs, idf: idf, media: soma / (N || 1) };
    return IDX;
  }
  function procurarNoSite(pergunta, max) {
    var ix = indice(); if (!ix) return [];
    var q = raizes(pergunta), pesos = {};
    q.forEach(function (r) {
      pesos[r] = Math.max(pesos[r] || 0, 1);
      (SINON[r] || []).forEach(function (s) { pesos[s] = Math.max(pesos[s] || 0, 0.6); });
    });
    var termos = Object.keys(pesos).filter(function (r) { return ix.idf[r]; });
    if (!termos.length) return [];
    var res = ix.docs.map(function (doc) {
      var s = 0, bateu = 0;
      termos.forEach(function (r) {
        var f = doc.tf[r]; if (!f) return;
        if (pesos[r] === 1) bateu++;
        s += pesos[r] * ix.idf[r] * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * doc.n / ix.media));
      });
      return { u: doc.d.u, p: doc.d.p, t: doc.d.t, x: doc.d.x, s: s, bateu: bateu };
    }).filter(function (r) { return r.s > 0; });
    res.sort(function (a, b) { return b.s - a.s; });
    return res.slice(0, max || 3);
  }
  // Escolhe as frases do trecho que mais têm a ver com a pergunta
  function melhoresFrases(trecho, pergunta) {
    var x0 = trecho.x.replace(/(^|\. )([A-Za-zÀ-ú ]{3,30})\. (\d[\d.,]*\s*\+?)\./g, "$1$2: $3.");
    if (x0.length <= 300) return x0;
    var q = {}; raizes(pergunta).forEach(function (r) { q[r] = 1; (SINON[r] || []).forEach(function (s) { q[s] = q[s] || 0.6; }); });
    var frases = trecho.x.replace(/([.!?])\s+/g, "$1\n").split("\n").filter(function (f) { return f.length > 12; });
    if (!frases.length) return trecho.x.slice(0, 280);
    var notas = frases.map(function (f, i) {
      var n = 0; raizes(f).forEach(function (r) { n += q[r] || 0; });
      return { f: f, i: i, n: n + (f.length > 40 ? 0.3 : 0) };
    });
    var top = notas.slice().sort(function (a, b) { return b.n - a.n; }).slice(0, 3)
      .sort(function (a, b) { return a.i - b.i; });
    var out = "";
    top.forEach(function (o) { if ((out + " " + o.f).length < 340) out += (out ? " " : "") + o.f; });
    return out || frases[0];
  }

  /* ---------------- Memória da conversa ---------------- */
  var MEM = { nome: "", apelido: "", assunto: "", assuntoTexto: "", pendente: null, n: 0 };
  try { var salvo = JSON.parse(W.sessionStorage.getItem("sekron_mau") || "null"); if (salvo) for (var k in salvo) MEM[k] = salvo[k]; } catch (e) {}
  function guardar() { try { W.sessionStorage.setItem("sekron_mau", JSON.stringify(MEM)); } catch (e) {} }

  function original(n) {
    var ws = String(ultimoBruto).split(/[^A-Za-zÀ-ÿ]+/);
    for (var i = 0; i < ws.length; i++) if (ws[i] && norm(ws[i]).trim() === n) return ws[i];
    return n;
  }
  var LANG = "pt";
  function L(pt, en, es) { return LANG === "en" && en != null ? en : LANG === "es" && es != null ? es : pt; }
  function capitalizar(s) { return s.split(" ").map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(" "); }
  function sorteio(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  var giro = {};
  function proximo(id, lista) { giro[id] = ((giro[id] == null ? -1 : giro[id]) + 1) % lista.length; return lista[giro[id]]; }
  function nomeOuVazio(prefixo) { return MEM.nome ? (prefixo || "") + MEM.nome : ""; }
  function chamado() { return MEM.apelido || "Maurício"; }

  var PALAVRAO = /\b(burro|idiota|lixo|otario|merda|porra|caralho|bosta|puta|viado|corno|imbecil|feio|chato|retardado|fdp|vsf|cu)\b/;
  var NAO_NOMES = { como: 1, assim: 1, voce: 1, vc: 1, que: 1, qual: 1, nada: 1, algo: 1, isso: 1, mesmo: 1, cliente: 1, sindico: 1, sindica: 1,
    morador: 1, moradora: 1, responsavel: 1, gerente: 1, dono: 1, dona: 1, funcionario: 1, funcionaria: 1, vigilante: 1, porteiro: 1,
    porteira: 1, novo: 1, nova: 1, interessado: 1, interessada: 1, de: 1, do: 1, da: 1, um: 1, uma: 1, aqui: 1, sim: 1, nao: 1, mau: 0 };

  /* ---------------- Conversa (antes do roteiro da Sekron) ---------------- */
  function hora() { return new Date().getHours(); }
  function cumprimentoDe(t) { var m = t.match(/(bom dia|boa tarde|boa noite)/); return m ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : "Oi"; }
  function cumprimentoAgora() { var h = hora(); return h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; }

  var PIADAS = [
    "Por que o porteiro levou um lápis para o trabalho? Para desenhar a linha de segurança! 😅",
    "Sabe qual é o vigilante mais calmo do mundo? O vigia-zen! 🧘",
    "O que a câmera disse para o alarme? \"Relaxa, eu tô de olho!\" 📹😄",
    "Por que a fechadura foi ao psicólogo? Ela vivia se sentindo trancada! 🔐",
    "Qual o lanche preferido do vigia noturno? Ronda de pão de queijo! 🧀😂"
  ];
  var CURIOSIDADES = [
    "Sabia que a maioria dos golpes em condomínio começa com alguém se passando por entregador ou técnico? Por isso conferir cada acesso faz tanta diferença.",
    "Uma dica que pouca gente usa: boa iluminação na entrada e na garagem já inibe muita ocorrência, antes mesmo de qualquer câmera.",
    "Curiosidade: na portaria remota, a central atende o interfone, confere a pessoa pelo vídeo e libera à distância, com tudo gravado.",
    "Sabia que, na Sekron, a central usa operadores e inteligência artificial juntos para confirmar um alarme em segundos? Isso evita alarme falso."
  ];

  // Cada item: re (regex no texto normalizado, sem acento) e r (função que devolve a resposta)
  var CONVERSA = [
    { id: "apelido_definir", re: /(te chamar|te chamo|te chamarei|chamar voce|te apelidar|apelidar voce|apelido (vai ser|sera|e|pode ser)|seu apelido (vai ser|sera|e|pode ser)|te dar o apelido)( de| como| que)? ([a-z]+(?: [a-z]+)?) ?$/,
      r: function (m) { return definirApelido(m[5]); } },
    { id: "apelido_pergunta", re: /apelido|como (eu )?(posso|devo|vou|poderia) (te )?chamar|como te chamo|posso te chamar|como (eu )?te chamo|nome carinhoso/,
      r: function () {
        if (/qual|como/.test(ultimoNorm) && MEM.apelido && /(seu|teu|meu) apelido|como eu te chamo|como te chamo/.test(ultimoNorm) && !/posso|dar/.test(ultimoNorm))
          return { msgs: [L("Você me chama de " + MEM.apelido + " 🥰 Eu adorei!", "You call me " + MEM.apelido + " 🥰 I love it!", "Me llamas " + MEM.apelido + " 🥰 ¡Me encanta!")] };
        MEM.pendente = { tipo: "apelido" };
        return { msgs: [L(sorteio(["Claro que pode! 😄", "Ahh, eu adoro apelido! 🥰", "Pode sim, fico até feliz! 😊"]), "Of course you can! 😄", "¡Claro que puedes! 😄"),
          L("Meu nome é Maurício, mas pode me chamar de Mau, Maumau ou do jeito que achar mais simpático. Qual vai ser?",
            "My name is Maurício, but you can call me Mau, Maumau or whatever nickname you like. What will it be?",
            "Me llamo Maurício, pero puedes llamarme Mau, Maumau o como te parezca más simpático. ¿Cuál será?")] };
      } },
    { id: "nome_usuario", re: /(meu nome e|me chamo|pode me chamar de|podes me chamar de|me chama de|aqui e o|aqui e a|aqui quem fala e o|aqui quem fala e a|eu sou o|eu sou a) ([a-z]+)/,
      r: function (m) {
        var n = m[2]; if (NAO_NOMES[n] || n.length < 2) return null;
        MEM.nome = capitalizar(original(n).toLowerCase());
        return { msgs: [L(sorteio(["Prazer, " + MEM.nome + "! 😊", "Muito prazer, " + MEM.nome + "! 🤝", "Que nome bonito, " + MEM.nome + "! 😄"]), "Nice to meet you, " + MEM.nome + "! 😊", "¡Mucho gusto, " + MEM.nome + "! 😊"),
          L("Pode contar comigo. Em que posso te ajudar?", "How can I help you?", "¿En qué te puedo ayudar?")], menu: true };
      } },
    { id: "lembra_nome", re: /(qual e|qual o|sabe|lembra|lembra do|lembra o) (o )?meu nome|como eu me chamo|quem sou eu/,
      r: function () { if (!MEM.nome) MEM.pendente = { tipo: "nome" }; return { msgs: [MEM.nome ? L("Claro! Você é " + MEM.nome + " 😄", "Sure! You're " + MEM.nome + " 😄", "¡Claro! Eres " + MEM.nome + " 😄") : L("Ainda não sei seu nome 😅 Como você se chama?", "I don't know your name yet 😅 What's your name?", "Todavía no sé tu nombre 😅 ¿Cómo te llamas?")] }; } },
    { id: "chamou", re: /^ (mau|maumau|mauzinho|mauricio|mauricinho|maurico|mauri) ?\?? $/,
      r: function () { return { msgs: [L(sorteio(["Chamou? 😄 Tô aqui!", "Oi, tô aqui! 👋 Pode falar.", "Presente! 🙋 Em que posso ajudar?"]), "You called? 😄 I'm here!", "¿Me llamaste? 😄 ¡Aquí estoy!")] }; } },
    { id: "saudacao", re: /^ (oi+|ola|opa|eae|e ai|salve|hey|hello|alo|oie|bom dia|boa tarde|boa noite|boa madrugada)( (mau|maumau|mauricio|tudo bem|tudo bom|td bem|como vai|pessoal))*( [a-z]+)? $/,
      r: function () {
        var apl = ultimoNorm.match(/ (mau|maumau|mauzinho|mauri) /);
        if (apl && !MEM.apelido) { MEM.apelido = capitalizar(apl[1]); return { msgs: [L("Oi! " + MEM.apelido + "? Já gostei do apelido 🥰", "Hi! " + MEM.apelido + "? I already love the nickname 🥰", "¡Hola! ¿" + MEM.apelido + "? Ya me encanta el apodo 🥰"), L("Em que posso te ajudar hoje?", "How can I help you today?", "¿En qué te puedo ayudar hoy?")], menu: true }; }
        if (LANG !== "pt") return { msgs: [L("", "Hi" + nomeOuVazio(", ") + "! 👋 I'm Maurício, Grupo Sekron's virtual assistant.", "¡Hola" + nomeOuVazio(", ") + "! 👋 Soy Maurício, el asistente virtual del Grupo Sekron."),
          L("", "I can answer questions about security, concierge, monitoring, cleaning and jobs, or pass you to our team. How can I help?", "Puedo responder dudas sobre seguridad, portería, monitoreo, limpieza y empleo, o pasarte con el equipo. ¿En qué te ayudo?")], menu: true };
        var c = /bom dia|boa tarde|boa noite/.test(ultimoNorm) ? cumprimentoDe(ultimoNorm) : cumprimentoAgora(), quem = nomeOuVazio(", ");
        if (MEM.n > 2) return { msgs: [sorteio(["Oi de novo" + quem + "! 😄", "Opa" + quem + ", tô aqui!"]) + " Em que mais posso ajudar?"], menu: true };
        if (/bom dia/.test(ultimoNorm) && hora() >= 18) return { msgs: ["Bom dia? Por aqui já é noite 😄 Mas tudo bem, a Sekron trabalha 24h!", "Sou o Maurício, assistente virtual do Grupo Sekron. Em que posso ajudar?"], menu: true };
        return { msgs: [c + quem + "! Tudo bem? 😊", "Sou o Maurício, assistente virtual do Grupo Sekron. Posso tirar dúvidas sobre segurança, portaria, monitoramento, limpeza, vagas ou te passar para a equipe. Em que posso ajudar?"], menu: true };
      } },
    { id: "e_voce", re: /^ (e )?(com )?(voce|vc|tu)( tambem| ai)? $|(tudo|to|estou|tou) (bem|otimo|joia|tranquilo|certo|de boa)( e| e com)? (voce|vc)|^ (to|estou|tou|tudo|tudo sim|sim tudo) (bem|otimo|joia|tranquilo|de boa|certo)( graças a deus| gracas a deus| e)? $/,
      r: function () { return { msgs: [sorteio(["Que bom! 😄 Por aqui tudo ótimo também.", "Tô ótimo, obrigado por perguntar! 😊", "Tudo certinho por aqui, de plantão como sempre 😎"]), "Me conta, em que posso te ajudar?"], menu: true }; } },
    { id: "significa", re: /significa (o nome )?sekron|origem do nome|por que (o nome e|se chama|o nome) sekron|de onde vem o nome/,
      r: function () { return { msgs: ["Essa história do nome eu ainda não aprendi 😅 Quem conta melhor é a própria equipe!", "O que posso dizer é que a Sekron é uma empresa familiar de Curitiba, com 23 anos de segurança."], botoes: ["faq:sobre", "fluxo:outro"] }; } },
    { id: "cnpj", re: /cnpj|razao social|inscricao estadual|dados da empresa para/,
      r: function () { return { msgs: ["O CNPJ e os dados cadastrais a equipe passa certinho na proposta ou pelo WhatsApp, pra não ter erro 😉"], botoes: ["fluxo:outro", "faq:legalidade"] }; } },
    { id: "dono", re: /(quem e|quem sao) (o |os |a )?(dono|donos|dona|fundador|fundadores|presidente|ceo|diretor|diretora|proprietario|responsavel)|quem manda (na|aqui)|quem fundou/,
      r: function () { return { msgs: ["A Sekron é uma empresa familiar: a tradição da família somada à gestão da nova geração 💛", "Para falar com a direção, a Ouvidoria chega direto nela."], botoes: ["link:ouvidoria", "faq:sobre"] }; } },
    { id: "pedir_orcamento", re: /(quero|queria|gostaria de|preciso de|vou querer|bora|vamos) (fazer |pedir |um |uma |o |a )*(orcamento|cotacao|proposta)|(pedir|fazer|solicitar) (um )?(orcamento|cotacao)|^ orcamento $|quero contratar/,
      r: function () { return { fluxo: "orcamento" }; } },
    { id: "indicacao", re: /(o que|qual) (voces |vc |voce )?(indicam|indica|recomendam|recomenda|sugerem|sugere)|qual (servico|o melhor|e o melhor)( servico)? (pra|para|pro)|preciso de seguranca (pra|para|pro|no|na)|como (deixar|tornar) (meu|minha|o|a) .*(seguro|segura)/,
      r: function () { return { msgs: ["Depende do local, mas posso te dar uma ideia:", "• Condomínio: portaria (remota ou 24 horas) com monitoramento 24h e identificação facial.\n• Empresa ou galpão: vigilância armada ou vigia e ronda, junto com o monitoramento.\n• Casa: monitoramento de câmeras e alarmes.", "Para indicar o ideal, a equipe faz uma avaliação do seu local, sem compromisso. Quer pedir?"], botoes: ["fluxo:orcamento", "faq:servicos", "faq:remota_vs_presencial"], pend: "fluxo:orcamento" }; } },
    { id: "risada", re: /^ (k{3,}|(ha){2,}h?|(rs){2,}|(he){2,}|(hu){2,}|lol|kk|kkk+ .*|(ha){2,} .*) $/,
      r: function () { return { msgs: [sorteio(["😄😄", "Haha! 😄", "Rsrs 😄"]) + " Posso te ajudar com mais alguma coisa?"] }; } },
    { id: "fato", re: /(quant[oa]s (semanas|dias|meses|horas|minutos|segundos) (tem|ha|existem|tem no|tem em) (um |o |uma |a )?(ano|dia|hora|semana|mes))|((um|o|uma) (ano|dia|hora|semana) tem quant[oa]s (semanas|dias|meses|horas|minutos))/,
      r: function () {
        var t = ultimoNorm, a = new Date().getFullYear(), bis = (a % 4 === 0 && a % 100 !== 0) || a % 400 === 0;
        var f = /semanas/.test(t) && /ano/.test(t) ? L("Um ano tem 52 semanas (e mais 1 dia, ou 2 nos anos bissextos).", "A year has 52 weeks (plus 1 day, or 2 in leap years).", "Un año tiene 52 semanas (y 1 día más, o 2 en años bisiestos).")
          : /dias/.test(t) && /ano/.test(t) ? L(a + " tem " + (bis ? 366 : 365) + " dias.", a + " has " + (bis ? 366 : 365) + " days.", a + " tiene " + (bis ? 366 : 365) + " días.")
          : /meses/.test(t) ? L("Um ano tem 12 meses.", "A year has 12 months.", "Un año tiene 12 meses.")
          : /horas/.test(t) && /dia/.test(t) ? L("Um dia tem 24 horas. E a central da Sekron trabalha todas elas 😎", "A day has 24 hours. And Sekron's control center works all of them 😎", "Un día tiene 24 horas. Y la central de Sekron trabaja todas 😎")
          : /dias/.test(t) && /semana/.test(t) ? L("Uma semana tem 7 dias.", "A week has 7 days.", "Una semana tiene 7 días.")
          : /minutos/.test(t) ? L("Uma hora tem 60 minutos.", "An hour has 60 minutes.", "Una hora tiene 60 minutos.") : null;
        return f ? { msgs: [f + " 📅"] } : null;
      } },
    { id: "data_festa", re: /(pascoa|natal(?! sekron)|ano novo|reveillon|dia dos namorados)/,
      r: function () {
        var t = ultimoNorm; if (!/quando|que dia|data|falta|cai|dia e|dia dos namorados/.test(t)) return null;
        var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
        function prox(fn) { var d = fn(hoje.getFullYear()); if (d < hoje) d = fn(hoje.getFullYear() + 1); return d; }
        function pascoa(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
          h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
          return new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1); }
        var nome, d;
        if (/pascoa/.test(t)) { nome = L("A Páscoa", "Easter", "Pascua"); d = prox(pascoa); }
        else if (/natal/.test(t)) { nome = L("O Natal", "Christmas", "Navidad"); d = prox(function (y) { return new Date(y, 11, 25); }); }
        else if (/ano novo|reveillon/.test(t)) { nome = L("O Ano Novo", "New Year's Day", "Año Nuevo"); d = prox(function (y) { return new Date(y + (new Date(y, 0, 1) < hoje ? 1 : 0), 0, 1); }); }
        else if (/valentine/.test(t) || LANG !== "pt") { nome = L("O Valentine's Day (dia dos namorados nos EUA e Europa)", "Valentine's Day", "San Valentín"); d = prox(function (y) { return new Date(y, 1, 14); }); }
        else { nome = "O Dia dos Namorados no Brasil"; d = prox(function (y) { return new Date(y, 5, 12); }); }
        var dias = Math.round((d - hoje) / 864e5), loc = L("pt-BR", "en-US", "es-ES");
        var quando = d.toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
        var falta = dias === 0 ? L(" É hoje! 🎉", " It's today! 🎉", " ¡Es hoy! 🎉") : L(" Faltam " + dias + " dias.", " That's " + dias + " days away.", " Faltan " + dias + " días.");
        return { msgs: [L(nome + " cai em " + quando + ".", nome + " is on " + quando + ".", nome + " es el " + quando + ".") + falta + " 📅",
          L("E nas datas especiais a central da Sekron continua 24h de olho 😉", "And on holidays, Sekron's control center keeps watching 24/7 😉", "Y en las fiestas la central de Sekron sigue 24 h atenta 😉")] };
      } },
    { id: "fora_ip", re: / (meu ip|endereco de ip|endereco ip|meu endereco ip) /,
      r: function () { return { msgs: [L("Daqui do chat eu não consigo ver o seu IP 😅 Uma busca por \"meu ip\" no Google mostra na hora.", "I can't see your IP from this chat 😅 Searching \"what is my ip\" on Google shows it right away.", "Desde este chat no puedo ver tu IP 😅 Si buscas \"cuál es mi ip\" en Google aparece al instante."),
        L("Agora, se for sobre segurança, aí é comigo!", "But if it's about security, I'm your guy!", "¡Pero si es sobre seguridad, cuenta conmigo!")], botoes: ["faq:servicos"] }; } },
    { id: "vida", re: /sentido da vida|significado da vida|razao de viver/,
      r: function () { return { msgs: ["Opa, pergunta profunda 😄 Acho que é cuidar de quem a gente ama, e manter todo mundo seguro!"] }; } },
    { id: "amor", re: /(o )?que (e|significa) (o )?(amor|amar)|sabe o que e (o )?amor/,
      r: function () { return { msgs: [L("Ih, essa é difícil até pra mim 😄 Mas acho que amor é cuidar de quem a gente gosta.", "Oh, that's a hard one even for me 😄 But I think love is taking care of the people you care about.", "Uy, esa es difícil hasta para mí 😄 Pero creo que el amor es cuidar a quien queremos."),
        L("Aliás, é o que a Sekron faz: \"nossa família cuidando da sua\" 💛", "That's actually Sekron's motto: \"our family taking care of yours\" 💛", "De hecho, es el lema de Sekron: \"nuestra familia cuidando de la tuya\" 💛")] }; } },
    { id: "teste", re: /tem alguem (ai|aqui)|^ alguem ai |(ta|esta|isso) funcionando|isso funciona|ta ligado|^ teste $|^ testando |^ alo /,
      r: function () { return { msgs: [L("Estou aqui! 👋 Pode mandar sua dúvida.", "I'm here! 👋 Go ahead and ask.", "¡Aquí estoy! 👋 Puedes preguntar.")] }; } },
    { id: "idade", re: /quantos anos (voce|vc|tu) tem|(sua|tua) idade|(voce|vc) e (novo|velho|novinho)|quando (voce|vc) nasceu|seu aniversario/,
      r: function () { return { msgs: ["Sou novinho: nasci junto com o site novo da Sekron! 😄", "Já a Sekron tem 23 anos de estrada em segurança. Experiência não falta por aqui."] }; } },
    { id: "onde_mora", re: /onde (voce|vc|tu) mora|(voce|vc) mora onde|de onde (voce|vc) e|onde (voce|vc) fica|onde (voce|vc) esta/,
      r: function () { return { msgs: ["Moro aqui no site da Sekron, de plantão 24 horas 😄", "Já a Sekron fica em Curitiba, com bases no Alto Boqueirão e no Hauer."], botoes: ["faq:endereco"] }; } },
    { id: "dorme", re: /(voce|vc) (dorme|descansa|cansa|nunca dorme|tira ferias|tem folga|folga|trabalha (24|o dia todo|sempre))|(voce|vc) nao dorme/,
      r: function () { return { msgs: ["Não durmo não! Fico de plantão 24h, igual à nossa central de monitoramento 😎"] }; } },
    { id: "comida", re: /(comida|prato|lanche|bebida|doce) (favorit|preferid)|(voce|vc) (come|bebe|gosta de comer)|(voce|vc) gosta de (pizza|cafe|chocolate|churrasco)/,
      r: function () { return { msgs: ["Se eu comesse, seria um cafezinho de plantão ☕😄", "E você, qual é a sua comida favorita?"] }; } },
    { id: "futebol", re: /futebol|(qual|seu|teu) time|(voce|vc) torce|coxa|athletico|atletico|parana clube|flamengo|corinthians|palmeiras|onde (assistir|passa|vai passar|ver) .*(jogo|partida|x|vs)|qual canal (vai passar|passa|que passa)|onde assistir/,
      r: function () { return { msgs: ["Aqui eu sou neutro: torço pela segurança de todos os times ⚽😄", "Mas em dia de jogo grande, a central fica de olho do mesmo jeito!"] }; } },
    { id: "favorito", re: /(cor|musica|filme|serie|animal|lugar|esporte|livro) (favorit|preferid)|(qual|o que) (voce|vc) (mais )?gosta/,
      r: function () { return { msgs: [sorteio(["Minha cor favorita é o dourado da Sekron ✨", "Gosto mesmo é de ver tudo seguro e tranquilo por aí 😄"]), "E você, me conta: posso te ajudar com algo?"] }; } },
    { id: "namoro", re: /(voce|vc|tu) (e|eh) (casado|solteiro|comprometido)|(tem|tens) (namorad|esposa|mulher|crush|filhos)|quer namorar|namora comigo|casa comigo/,
      r: function () { return { msgs: ["Haha, sou casado com o trabalho 😄💛", "Meu coração é todo da segurança dos clientes Sekron!"] }; } },
    { id: "familia", re: /(voce|vc) tem (familia|pai|mae|irmao|irma|amigos)/,
      r: function () { return { msgs: ["Minha família é a equipe Sekron 😄", "E a Sekron, aliás, é uma empresa familiar, com tradição de família e a gestão da nova geração."], botoes: ["faq:sobre"] }; } },
    { id: "gosta_trabalho", re: /(voce|vc) (gosta|curte|ama) (do|de|o) (seu|teu) (trabalho|emprego)|(voce|vc) (e|eh) feliz (aqui|trabalhando)/,
      r: function () { return { msgs: ["Adoro! 😄 Passo o dia ajudando gente a ficar mais segura, e ainda trabalho com a equipe da Sekron.", "Melhor emprego do mundo (e olha que eu não tiro férias 😅)."] }; } },
    { id: "recomenda", re: /(recomenda|indica|sugere) (um|uma|algum|alguma) (filme|serie|musica|livro|jogo|anime|restaurante)/,
      r: function () { return { msgs: ["Hmm, de filme eu só entendo de cena de segurança 😄🎬", "Mas se quiser uma recomendação de verdade, é a nossa portaria remota! Quer conhecer?"], botoes: ["faq:portaria_remota", "faq:servicos"] }; } },
    { id: "whats_rh", re: /(whatsapp|whats|zap|telefone|numero|contato) (do|da|de) (rh|recursos humanos|vagas|curriculo|selecao)|(rh|recursos humanos) (whatsapp|telefone|numero)/,
      r: function () { return { msgs: ["O WhatsApp do RH, para vagas e currículos, é o (41) 98616-6693. 📄", "Lá você manda o currículo em PDF. Se quiser, eu já preparo a mensagem pra você."], botoes: ["fluxo:vagas", "link:vagas"] }; } },
    { id: "sentimentos", re: /(voce|vc) (tem sentimento|sente|e feliz|esta feliz|ta feliz|fica triste|tem emoc)|como (voce|vc) se sente/,
      r: function () { return { msgs: ["Sou um assistente virtual, então não sinto como você 🙂", "Mas posso dizer que fico \"feliz\" sempre que consigo ajudar alguém por aqui!"] }; } },
    { id: "chatgpt", re: /chat ?gpt|openai|gemini|alexa|siri|(voce|vc) (e|eh) (uma )?(ia|inteligencia artificial)|(voce|vc) e inteligente|(voce|vc) usa ia/,
      r: function () { return { msgs: ["Não sou o ChatGPT 😄 Sou o Maurício, assistente feito sob medida para o Grupo Sekron.", "Funciono aqui mesmo no site e aprendo com o conteúdo dele. Quando a pergunta precisa de uma pessoa, te passo para a equipe."] }; } },
    { id: "quem_criou", re: /quem (te|o) (criou|fez|programou|desenvolveu|inventou)|quem (criou|fez|programou) (voce|vc|o mauricio)|como (voce|vc) foi (criado|feito)/,
      r: function () { return { msgs: ["Fui criado especialmente para o Grupo Sekron, junto com este site 😊", "Minha missão é tirar dúvidas na hora e encaminhar você para a pessoa certa da equipe."] }; } },
    { id: "nome_completo", re: /(seu|teu) (nome completo|sobrenome)|mauricio de que|mauricio do que/,
      r: function () { return { msgs: ["Maurício Sekron, muito prazer! 🤝😄"] }; } },
    { id: "genero", re: /(voce|vc) (e|eh) (homem|mulher|menino|menina)|qual (seu|teu) genero/,
      r: function () { return { msgs: ["Sou o Maurício, o vigilante virtual da Sekron. É aquele de uniforme aqui no canto da tela 😄👮"] }; } },
    { id: "carinho", re: /te amo|amo (voce|vc)|gosto (muito )?de (voce|vc)|(voce|vc) (e|eh) (mt |muito |mto |tao |super |bem )?(fofo|fofinho|lindo|um amor|querido|demais|legal|incrivel|otimo|o melhor|top|bom|inteligente|esperto|engracad|divertid|simpatic|gente boa|educad)|(que )?fofo|que amor|amei (voce|vc)/,
      r: function () { return { msgs: [sorteio(["Own, que fofo! 🥰 Muito obrigado!", "Assim eu fico sem graça 😊 Obrigado!", "Valeu demais! 😄💛"]) + (MEM.apelido ? " Do seu " + MEM.apelido + "." : ""), "Precisando de qualquer coisa, é só chamar."] }; } },
    { id: "triste", re: /(estou|to|tou|ando|me sinto|fiquei|t) (muito |meio |bem )?(triste|mal|cansad|desanimad|estressad|chatead|sozinh|ansios|preocupad)/,
      r: function () { return { msgs: ["Poxa" + nomeOuVazio(", ") + ", sinto muito que esteja assim 💛", "Se quiser conversar sobre algo em que eu possa ajudar, tô aqui. E se for algo mais sério, procure alguém de confiança ou o CVV no 188, que atende 24h."] }; } },
    { id: "medo", re: /(estou|to|tou) com medo|ouvi (um )?barulho|barulho estranho|(alguem|pessoa|carro|moto|homem) (estranh|suspeit)|tem alguem (no|na|rondando|tentando)|me seguindo|tentando entrar/,
      r: function () { return { msgs: ["Se você sente que há risco agora, ligue já para a Polícia Militar no 190 e fique em um lugar seguro.", "Se você é cliente Sekron, avise também a nossa central 24h no (41) 3344-1642."], botoes: ["faq:contato"] }; } },
    { id: "hora", re: /que horas (sao|e)|qual (a )?hora|me (diz|diga|fala) (a|as) hora|horas agora|hora agora/,
      r: function () { var d = new Date(), hm = d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0"); return { msgs: [L("Agora são " + d.getHours() + "h" + String(d.getMinutes()).padStart(2, "0") + " ⏰ E a central da Sekron está funcionando, como sempre, 24h.", "It's " + hm + " right now ⏰ And Sekron's control center is working 24/7, as always.", "Ahora son las " + hm + " ⏰ Y la central de Sekron funciona 24 h, como siempre.")] }; } },
    { id: "data", re: /que dia (e|eh) hoje|qual (a )?data|dia de hoje|hoje e que dia/,
      r: function () { var d = new Date(), loc = L("pt-BR", "en-US", "es-ES"); return { msgs: [L("Hoje é ", "Today is ", "Hoy es ") + d.toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " 📅"] }; } },
    { id: "clima", re: /vai chover|previsao do tempo|como (esta|ta) o tempo|(esta|ta) (frio|calor|chovendo)|temperatura (hoje|agora)/,
      r: function () { return { msgs: ["Daqui do site não consigo ver a previsão do tempo 😅", "Mas chuva ou sol, a central da Sekron trabalha 24h do mesmo jeito ☔☀️"] }; } },
    { id: "curiosidade", re: /curiosidade|me conta (algo|uma coisa)|fato interessante|me ensina algo/,
      r: function () { return { msgs: [proximo("curio", CURIOSIDADES)], botoes: ["faq:dicas", "faq:servicos"] }; } },
    { id: "piada", re: /piada|me (faz|faca) rir|algo engracado|outra piada|me conta uma (boa|engracada)/,
      r: function () { return { msgs: [proximo("piada", PIADAS)], botoes: ["faq:servicos"] }; } },
    { id: "desculpa", re: /^ (desculp|foi mal|perdao|perdoa|sorry)|me desculp/,
      r: function () { return { msgs: ["Imagina, tá tudo certo! 😊 Em que posso ajudar?"] }; } },
    { id: "capacidades", re: /o que (voce|vc) (sabe|faz|pode)|como (voce|vc) (pode|consegue) (me )?ajudar|(voce|vc) (sabe|pode) fazer o que|no que (voce|vc) ajuda|^ (me )?ajuda( ai| aqui| por favor| pfv)? $|preciso de (uma )?ajuda $|^ help $|^ menu $|^ opcoes $|^ inicio $/,
      r: function () { return { msgs: ["Eu posso:", "• explicar os serviços da Sekron (portaria, vigilância, monitoramento, limpeza e mais);\n• montar seu pedido de orçamento;\n• ajudar clientes, funcionários e quem quer trabalhar com a gente;\n• e procurar qualquer informação aqui no site. É só perguntar!"], menu: true }; } },
    { id: "tchau", re: /^ (tchau|ate mais|ate logo|ate amanha|falou|flw|adeus|bye|fui|vou nessa)|boa noite pra (voce|vc)|tenha um bom/,
      r: function () { return { msgs: [sorteio(["Até mais" + nomeOuVazio(", ") + "! 👋", "Tchau" + nomeOuVazio(", ") + "! Foi um prazer 😊"]) + " A Sekron está aqui 24 horas."] }; } }
  ];

  function definirApelido(bruto) {
    var ap = String(bruto || "").trim().split(" ").slice(0, 2).join(" ");
    if (!ap || NAO_NOMES[ap] || ap.length < 2) return null;
    var bt = W.SekronBot && W.SekronBot.buscar && W.SekronBot.buscar(ap);
    if (bt && !bt.conversa) return null;
    if (PALAVRAO.test(" " + ap + " ")) { MEM.pendente = null; return { msgs: [L("Hmm, esse eu vou deixar passar 😅", "Hmm, I'll pass on that one 😅", "Mmm, ese lo voy a dejar pasar 😅"), L("Mas Mau ou Maumau eu aceito com carinho!", "But Mau or Maumau I'll happily take!", "¡Pero Mau o Maumau los acepto con cariño!")] }; }
    MEM.apelido = capitalizar(ap.split(" ").map(original).join(" ").toLowerCase()); MEM.pendente = null;
    var fofo = /mau|mauzinho|maumau|mauri/i.test(ap);
    var msgs = [L(fofo ? MEM.apelido + "? Que fofo, adorei! 🥰" : sorteio([MEM.apelido + "? Adorei! 😄", "Fechado, a partir de agora sou o " + MEM.apelido + " pra você 😄"]),
      MEM.apelido + "? So cute, I love it! 🥰", "¿" + MEM.apelido + "? ¡Qué tierno, me encanta! 🥰")];
    msgs.push(MEM.nome ? L("Pode contar com o seu " + MEM.apelido + ", " + MEM.nome + "! Em que posso ajudar?", "Your " + MEM.apelido + " is here for you, " + MEM.nome + "! How can I help?", "¡Tu " + MEM.apelido + " está aquí para ti, " + MEM.nome + "! ¿En qué te ayudo?")
      : L("E você, como gosta de ser chamado?", "And you, what should I call you?", "¿Y tú, cómo te gusta que te llamen?"));
    if (!MEM.nome) MEM.pendente = { tipo: "nome" };
    return { msgs: msgs };
  }

  /* ---------------- Contas simples ("quanto é 12 x 3?") ---------------- */
  function conta(t) {
    var m = t.match(/(\d+) (mais|menos|vezes|x|dividido por) (\d+)/) ||
      String(ultimoBruto).replace(",", ".").match(/(\d+(?:\.\d+)?)\s*([+\-*x×\/÷])\s*(\d+(?:\.\d+)?)/);
    if (!m || !/quanto|calcul|conta |resultado|=|^\s*[\d.,\s+\-*x×\/÷]+\??\s*$/i.test(ultimoBruto)) return null;
    var a = parseFloat(m[1]), b = parseFloat(m[3]), op = m[2], r;
    if (op === "mais" || op === "+") r = a + b; else if (op === "menos" || op === "-") r = a - b;
    else if (op === "vezes" || op === "x" || op === "*" || op === "×") r = a * b; else r = b === 0 ? null : a / b;
    if (r == null || !isFinite(r)) return { msgs: [L("Dividir por zero nem a central da Sekron consegue 😅", "Not even Sekron's control center can divide by zero 😅", "Ni la central de Sekron puede dividir por cero 😅")] };
    var v = String(Math.round(r * 100) / 100);
    return { msgs: [L("Dá " + v.replace(".", ",") + " 🧮", "That's " + v + " 🧮", "Da " + v.replace(".", ",") + " 🧮"), L("Contas eu faço, mas meu forte mesmo é segurança 😄", "I can do math, but my real thing is security 😄", "Hago cuentas, pero lo mío es la seguridad 😄")] };
  }

  /* ---------------- Decisão principal ---------------- */
  var ultimoNorm = "", ultimoBruto = "";
  var SIM = /^ (sim|s|ss|quero|quero sim|pode|pode ser|claro|bora|isso|ok|okay|beleza|blz|manda|vamos|sim por favor|com certeza|por favor|aceito|positivo|uhum|aham|yes|pode sim|sim quero) $/;
  var NAO = /^ (nao|n|nao obrigado|nao obrigada|agora nao|depois|talvez depois|nao precisa|deixa|deixa pra la|negativo|no) $/;
  var MAIS = /^ (mais|fala mais|me fala mais|me conta mais|mais detalhes|detalha|explica|explica melhor|como assim|nao entendi|nao ficou claro|e ai|e entao|continua|e mais|mais informacoes|saber mais) $/;
  var SAUDA_ANTES = /^ (oi+|ola|opa|bom dia|boa tarde|boa noite|eae|e ai|salve|hey) /;

  function itemPorId(id) { var c = (W.SekronBot && W.SekronBot.contexto) || []; for (var i = 0; i < c.length; i++) if (c[i].id === id) return c[i]; return null; }
  var NOME_SERV = { portaria_remota: "a portaria remota", facial: "a identificação facial", monitoramento: "o monitoramento 24h",
    armada: "a vigilância armada", portaria24: "a portaria 24 horas", ronda: "vigia e ronda", software: "o software condominial", limpeza: "a limpeza e conservação" };
  function deItem(item) {
    var msgs = Array.isArray(item.resposta) ? item.resposta.slice() : [item.resposta];
    if (item.id === "preco" && NOME_SERV[MEM.assunto]) msgs[0] = "Sobre " + NOME_SERV[MEM.assunto] + ": " + msgs[0].charAt(0).toLowerCase() + msgs[0].slice(1);
    var botoes = item.botoes || [], ult = msgs[msgs.length - 1];
    if (/\?$/.test(ult) && botoes[0] && /^fluxo:/.test(botoes[0]) && /quer|posso|deseja/i.test(ult)) MEM.pendente = { tipo: "sim", acao: botoes[0] };
    if (!item.conversa) { MEM.assunto = item.id; MEM.assuntoTexto = ""; }
    return { msgs: msgs, botoes: botoes, _id: item.id };
  }
  function doSite(pergunta, achados) {
    var a = achados[0], frases = melhoresFrases(a, pergunta);
    var intro = proximo("intro", ["Olha o que encontrei aqui no site:", "Pelo que está no nosso site:", "Sobre isso, o site diz o seguinte:", (a.u === "/" ? "Achei isto na página inicial:" : "Achei isto na página " + a.p + ":")]);
    MEM.assunto = ""; MEM.assuntoTexto = pergunta; MEM.ultimoTrecho = a.x;
    function rot(x) { return x.u === "/" ? "Ver página inicial" : "Ver página " + x.p; }
    var botoes = ["url:" + a.u + "|" + rot(a)];
    if (achados[1] && achados[1].u !== a.u && achados[1].s > a.s * 0.75) botoes.push("url:" + achados[1].u + "|" + rot(achados[1]));
    botoes.push("fluxo:outro");
    return { msgs: [intro, frases], botoes: botoes };
  }
  function confiavel(achados, pergunta) {
    if (!achados.length) return false;
    var a = achados[0], nq = raizes(pergunta).length;
    return a.bateu >= 1 && a.s >= (nq <= 1 ? 3.2 : 4.2);
  }

  /* Recebe o texto digitado e devolve {msgs, botoes, menu, fluxo} ou null (null = usa as respostas antigas) */
  function pensar(texto) {
    var I = W.MauricioIdiomas;
    LANG = I ? I.detectar(texto, MEM.lang) : "pt"; MEM.lang = LANG;
    var t = LANG !== "pt" && I ? I.traduzir(norm(texto), LANG) : norm(texto), item;
    ultimoNorm = t; ultimoBruto = LANG === "pt" ? texto : t; MEM.n++;
    var q = t; // pergunta já em português
    var pend = MEM.pendente; MEM.pendente = null;
    var curto = t.trim().split(" ").length <= 3 && !/\?/.test(texto);
    var buscar = W.SekronBot && W.SekronBot.buscar;

    try {
      // 0) Filtro: ódio, assédio, crime, ameaça, LGPD e perguntas bizarras (antes de tudo)
      var F = W.MauricioFiltro, orig = norm(texto);
      var fx = F && (F.checar(t, texto) || (orig !== t ? F.checar(orig, texto) : null));
      if (fx) {
        if (fx.apagar) { MEM.nome = ""; MEM.apelido = ""; MEM.assunto = ""; MEM.assuntoTexto = ""; MEM.ultimoTrecho = null; MEM.avisos = 0;
          try { W.sessionStorage.removeItem("sekron_mau"); } catch (e) {} }
        if (fx.bloqueio) {
          MEM.avisos = (MEM.avisos || 0) + 1;
          if (MEM.avisos >= 3) { var enc = F.R.encerrar; return fim({ msgs: (enc[LANG] || enc.pt).slice(), botoes: ["faq:contato", "faq:ouvidoria"], traduzido: true }, "bloq_encerrar"); }
        }
        return fim({ msgs: (fx.m[LANG] || fx.m.pt).slice(), botoes: fx.botoes || [], traduzido: true }, fx.id);
      }

      // 1) Respondendo a uma pergunta do Maurício
      var roteiro = buscar ? buscar(q) : null, ehAssunto = roteiro && !roteiro.conversa;
      var ehNome = /(meu nome e|me chamo|pode me chamar de|eu sou o|eu sou a) /.test(t);
      if (pend && pend.tipo === "apelido" && curto && !SIM.test(t) && !NAO.test(t) && !roteiro && !ehNome && !/\?/.test(texto)) {
        var ap = definirApelido(t.trim().replace(/^(de|e|eh|pode ser|que tal|vai ser|seria) /, ""));
        if (ap) return fim(ap, "apelido_definir");
      }
      if (pend && pend.tipo === "nome" && curto && !SIM.test(t) && !NAO.test(t)) {
        var nm = t.trim().replace(/^(meu nome e|me chamo|sou o|sou a|e|eh|pode me chamar de) /, "").split(" ")[0];
        if (nm && !NAO_NOMES[nm] && nm.length > 1 && !roteiro && !/^(mau|maumau|mauricio)$/.test(nm)) {
          MEM.nome = capitalizar(original(nm).toLowerCase());
          return fim({ msgs: [L("Prazer, " + MEM.nome + "! 😊 Agora somos amigos.", "Nice to meet you, " + MEM.nome + "! 😊 Now we're friends.", "¡Mucho gusto, " + MEM.nome + "! 😊 Ahora somos amigos."), L("Me conta, como posso te ajudar?", "How can I help you?", "¿En qué te puedo ayudar?")], menu: true }, "nome_usuario");
        }
      }
      if (pend && pend.tipo === "sim") {
        if (SIM.test(t)) return fim({ fluxo: pend.acao.split(":")[1] }, pend.acao);
        if (NAO.test(t)) return fim({ msgs: [L(sorteio(["Tranquilo! Se precisar, é só chamar 😊", "Sem problemas! Fico por aqui se precisar."]), "No problem! I'm here if you need me 😊", "¡Sin problema! Aquí estoy si me necesitas 😊")], menu: true }, "nao");
      }
      if (MEM.pendente == null && SIM.test(t) && !pend) return fim({ msgs: [L("Show! 😄 Me conta o que você precisa que eu te ajudo.", "Great! 😄 Tell me what you need and I'll help.", "¡Genial! 😄 Cuéntame qué necesitas y te ayudo.")], menu: true }, "sim");

      // 2a) Guia de segurança (perguntas comuns da internet sobre segurança)
      var G = W.MauricioGuia || [];
      for (var gi = 0; gi < G.length; gi++) {
        if (G[gi].re.test(t) || G[gi].re.test(orig)) {
          MEM.assunto = ""; MEM.assuntoTexto = "";
          return fim({ msgs: (G[gi][LANG] || G[gi].pt).slice(), botoes: G[gi].botoes || [], traduzido: true }, G[gi].id);
        }
      }

      // 2) Contas e conversa
      var c = conta(t); if (c) return fim(c, "conta");
      for (var i = 0; i < CONVERSA.length; i++) {
        var m = t.match(CONVERSA[i].re);
        if (m) { var r = CONVERSA[i].r(m); if (r) { if (r.pend) { MEM.pendente = { tipo: "sim", acao: r.pend }; delete r.pend; } return fim(r, CONVERSA[i].id); } }
      }

      // 2b) Perguntas gerais (fora do assunto da Sekron): não inventa resposta
      var GERAL = /^ (o que e|o que sao|o que significa|quem e|quem foi|quem sao|por que|porque|como (fazer|faco|faz|dar|tirar|emagrecer|ganhar|perder|aprender|cozinhar|limpar o|consertar)|qual (e )?a capital|quando foi|quem ganhou|quem descobriu|qual o maior|qual a maior)/;
      var dom = DOMINIO.test(t);
      if (GERAL.test(t) && !dom) return fim(foraDoTema(), "fora");
      var pf = t.match(/(quanto custa|quanto vale|preco d[oae]s?|quanto (e|sai|fica) (um|uma|o|a)) (.+?) $/);
      if (pf && pf[4] && !DOMINIO.test(" " + pf[4] + " ") && palavras(pf[4]).length) return fim({ msgs: [L("Do preço disso eu não sei 😅 Aqui eu só conheço os serviços da Sekron.", "I don't know the price of that 😅 I only know about Sekron's services.", "No sé el precio de eso 😅 Solo conozco los servicios de Sekron."),
        L("E o valor deles a equipe passa numa proposta sob medida, sem compromisso.", "Their price comes in a custom proposal from our team, with no commitment.", "Su precio lo da el equipo en una propuesta a medida, sin compromiso.")], botoes: ["faq:servicos", "fluxo:orcamento"] }, "fora_preco");

      // 3) "Fala mais" / "não entendi": continua o assunto anterior
      if (MAIS.test(t) && (MEM.assunto || MEM.assuntoTexto)) {
        var it0 = itemPorId(MEM.assunto);
        var base = MEM.assuntoTexto || (it0 && !/^(preco|contrato|prazo|visita|cliente|contato)$/.test(it0.id) ? it0.chaves.slice(0, 3).join(" ") : "");
        var ach = base ? procurarNoSite(base, 4).filter(function (a) { return a.x !== MEM.ultimoTrecho; }) : [];
        if (ach.length && confiavel(ach, base)) { var d = doSite(base, ach); if (LANG === "pt") d.msgs[0] = "Claro! Mais um pouco sobre isso:"; return fim(d, "site"); }
        if (it0 && it0.botoes && it0.botoes.length) return fim({ msgs: [L("Posso te contar mais sobre estes pontos, ou te passar para a equipe:", "I can tell you more about these, or pass you to the team:", "Puedo contarte más sobre esto, o pasarte con el equipo:")], botoes: it0.botoes.concat(it0.botoes.indexOf("fluxo:outro") < 0 ? ["fluxo:outro"] : []) }, "mais");
      }

      // 4) Roteiro da Sekron (respostas aprovadas em atendimento.js)
      item = roteiro;
      // Ajustes finos do roteiro
      if (/ (salario|quanto paga|quanto ganha|remuneracao|beneficio|vale (alimentacao|transporte|refeicao)|piso salarial|carteira assinada|clt) /.test(t)) item = itemPorId("vagas_req") || item;
      else if (/ (contratam|contratando|estao contratando|tem vaga|tem vagas) /.test(t)) item = itemPorId(/experiencia|requisit|precisa ter|idade|curso/.test(t) ? "vagas_req" : "vagas") || item;
      if (item && item.id === "servicos") {
        var r2 = t.replace(/ (trabalham com|voces fazem|fazem|oferecem|tem|servicos?|de|com|voces) /g, " ").trim();
        var it3 = palavras(r2).length ? buscar(r2) : null;
        if (it3 && !it3.conversa && it3.id !== "servicos") item = it3;
      }
      if (/ quanto (voces )?(custa|custam|cobram|cobra|sai|fica)|qual (e )?o valor|quais (sao )?os precos| preco /.test(t) && !/ (salario|paga|ganha) /.test(t)) item = itemPorId("preco") || item;
      if (/como (eu )?(falo|entro em contato|faco contato|contato) com voces|como (contatar|contato)|falar com voces|como (eu )?(ligo|chamo) (pra|para) voces/.test(t)) item = itemPorId("contato") || item;
      if (/ (elogi|reclama|denunci|sugest)/.test(t) && !/ouvidoria/.test(t)) item = itemPorId("ouvidoria") || item;
      if (/(valores|missao|visao|principios) (da|do|de) (empresa|sekron|grupo|voces)|quais (sao )?(os )?(seus |teus )?valores|valores da sekron/.test(t)) item = itemPorId("valores") || item;
      if (item && item.id === "como_funciona") {
        var resto = t.replace(/ (como (que )?funciona|como e que funciona|funciona como) /, " ").trim();
        if (palavras(resto).length && !/central|monitor|alarme|camera|intelig|sensor|dispar/.test(resto)) {
          var it2 = buscar(resto);
          if (it2 && !it2.conversa && it2.id !== "como_funciona" && it2.id !== "horario") item = it2;
          else { var a2 = procurarNoSite(resto, 3); if (confiavel(a2, resto)) return fim(doSite(resto, a2), "site"); }
        }
      }
      if (/ quant[oa]s /.test(t) && !/custa|cobra|valor|preco|pag/.test(t)) {
        var aq = procurarNoSite(q, 6).filter(function (a) { return /\d{2,}/.test(a.x); });
        if (aq.length && aq[0].bateu >= 1 && aq[0].s >= 2) return fim(doSite(q, aq), "site");
      }
      if (item && !item.conversa) {
        var resp = deItem(item);
        if (SAUDA_ANTES.test(t) && LANG === "pt") resp.msgs.unshift(cumprimentoDe(t) + nomeOuVazio(", ") + "! 😊");
        return fim(resp, item.id);
      }

      // 5) Procura no conteúdo do site
      var achados = procurarNoSite(q, 3);
      if (confiavel(achados, q)) return fim(doSite(q, achados), "site");

      // 6) Conversa do roteiro antigo (obrigado, risada, ofensa...)
      if (item) return fim(deItem(item), item.id);

      // 7) Não achou: assunto da Sekron -> oferece a equipe; outro assunto -> resposta simpática
      if (dom) { MEM.pendente = { tipo: "sim", acao: "fluxo:outro" };
        return fim({ msgs: [L("Essa eu não sei responder com certeza, mas a equipe da Sekron te responde rapidinho. Quer que eu encaminhe sua pergunta?", "I'm not sure about that one, but Sekron's team will answer you quickly. Want me to forward your question?", "Esa no la sé con certeza, pero el equipo de Sekron te responde rápido. ¿Quieres que envíe tu pregunta?")], botoes: ["fluxo:outro", "fluxo:orcamento", "faq:contato"] }, "nao_sei"); }
      return fim(foraDoTema(), "fora");
    } catch (e) { if (W.console) console.warn("Maurício:", e); }
    guardar();
    return null;
  }
  var DOMINIO = /sekron|segur|portaria|porteir|vigil|vigia|ronda|monitor|camera|cftv|alarm|condomin|predio|empresa|servic|limpeza|conserva|acesso|facial|biometr|orcament|proposta|vaga|emprego|curricul|client|funcionari|ouvidoria| app |aplicativo|software|cookie|lgpd| site |senha|login| voce| vc |mauricio| mau |outubro rosa|maio amarelo|natal sekron|evento|armad|escolta|central|contrato|sindic|guarita|tutorial|area do|portao|invas|assalt|roub|furt|instagram|facebook|linkedin|redes sociais|whatsapp|telefone|endereco/;
  var FORA = [
    ["Essa eu fico devendo 😅 Sou especialista em segurança e nos serviços da Sekron, então prefiro não chutar.", "I'll have to pass on that one 😅 I'm a specialist in security and Sekron's services, so I'd rather not guess.", "Esa te la debo 😅 Soy especialista en seguridad y en los servicios de Sekron, así que prefiero no inventar."],
    ["Hmm, disso eu não entendo muito 😅 Mas se for sobre segurança para sua casa, empresa ou condomínio, estou aqui!", "Hmm, I don't know much about that 😅 But if it's about security for your home, business or building, I'm here!", "Mmm, de eso no sé mucho 😅 Pero si es sobre seguridad para tu casa, empresa o condominio, ¡aquí estoy!"],
    ["Boa pergunta, mas essa foge do que eu sei 😄 Aqui eu entendo de portaria, vigilância, monitoramento e limpeza.", "Good question, but that's outside what I know 😄 I know about concierge, security guards, monitoring and cleaning.", "Buena pregunta, pero se sale de lo que sé 😄 Yo sé de portería, vigilancia, monitoreo y limpieza."]
  ];
  function foraDoTema() {
    var f = proximo("fora", FORA);
    return { msgs: [L(f[0], f[1], f[2]) + (MEM.apelido ? L(" Ass.: seu " + MEM.apelido + " 😉", "", "") : ""), L("Posso te ajudar com algo disso?", "Can I help you with any of that?", "¿Te ayudo con algo de eso?")], botoes: ["faq:servicos", "fluxo:orcamento", "fluxo:outro"] };
  }
  // Coloca o assunto (id) e, em inglês/espanhol, troca o texto pela tradução
  function fim(r, id) {
    r._id = r._id || id || "";
    var I = W.MauricioIdiomas;
    if (LANG !== "pt" && I && r.msgs && !r.traduzido) {
      var tr = I.RESP[LANG] && I.RESP[LANG][r._id];
      if (tr) r.msgs = typeof tr === "function" ? tr() : tr.slice();
      else if (r._id === "site") r.msgs[0] = I.INTRO_SITE[LANG];
      else if (I.detectar(r.msgs.join(" "), null) === "pt") r.msgs.unshift(I.AVISO[LANG]);
    }
    guardar(); return r;
  }

  W.MauricioCerebro = { pensar: pensar, procurarNoSite: procurarNoSite, memoria: MEM, _norm: norm, _raiz: raiz };
})();
