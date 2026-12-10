/* =====================================================================
   IDIOMAS DO MAURÍCIO (inglês e espanhol, sem API)
   1) detectar(): descobre se a pessoa escreveu em português, inglês ou espanhol.
   2) traduzir(): troca expressões em inglês/espanhol pelas equivalentes em português,
      para o cérebro entender a pergunta com as mesmas regras.
   3) RESP: as respostas do Maurício em inglês e espanhol (por assunto).
   O que não tiver tradução aqui é respondido em português, com um aviso no idioma da pessoa.
   ===================================================================== */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : this;

  function lista(s) { var o = {}; s.split(" ").forEach(function (w) { o[w] = 1; }); return o; }
  var MARCAS = {
    en: lista("the what whats how is are you your do does much where when who hello hi thanks thank please can i my it of to there this anyone want would like tell give call old weather time bye goodbye good morning afternoon evening have any know joke jokes services price prices phone number hiring jobs job open located address quote hire company security guard guards armed licensed cities areas founded long game watch cost love lose weight tie screenshot christmas easter valentine valentines week weeks year rain robbery breaking someone house doorman concierge remote working thing on channel tonight expensive why new pope office contact weekends cover outside serve business offer list legal authorized police federal monitor monitoring cameras alarms happening now help emergency nickname name age born robot see later lot fast send"),
    es: lista("hola gracias cuanto cuanta cuantos cuantas cuesta donde cual cuales quien eres tienes tienen ustedes usted puedo llamarte llamas apodo dime cuentame chiste hay es el los las del y muy hoy llover hace pascua navidad enamorados valentin partido ver precio vale nuevo hacer bajar peso corbata pantalla algun gracioso ahi esto prueba buenos buenas tardes noches edad naciste adios chao chau hasta servicios ofrecen hacen estan autorizados licencia guardias armados seguridad porteria conserje monitorean monitoreo camaras alarmas ubicados direccion queda oficina telefono contacto atencion abren fines vacantes empleo quiero trabajar atienden ciudades zonas cubren fuera ayuda entrando mi robo ahora mismo fundo presupuesto cotizacion pueden contratarlos un una ponerte llamo nombre amigo fecha faltan pasan canal algo sabes significa amar tan caro que se puedes"),
    pt: lista("voce voces vc vcs nao sao tem qual quanto quantos quantas onde quem obrigado obrigada oi ola um uma eu meu minha seu sua pra para isso esta estao ta tudo bem fazem custa preco valor como e o a os as de do da no na com por que quero posso te chamar apelido vigilante seguranca portaria empresa trabalhar vaga emprego orcamento tchau valeu ate mais legal fica endereco telefone numero atendem vamos fazer dia hoje amanha agora")
  };
  // Palavras que existem nos dois idiomas não ajudam a decidir
  ["de", "a", "e", "o", "que", "como", "no", "por", "dia", "hoje", "se", "significa", "amar", "caro", "canal", "algo", "ver", "vale", "mismo", "tan", "me", "te", "fecha", "hora"].forEach(function (w) { delete MARCAS.pt[w]; delete MARCAS.es[w]; delete MARCAS.en[w]; });
  for (var w0 in MARCAS.pt) if (MARCAS.es[w0] || MARCAS.en[w0]) { delete MARCAS.pt[w0]; delete MARCAS.es[w0]; delete MARCAS.en[w0]; }
  ["say", "something", "funny", "much", "any", "should", "will", "ll", "d", "s", "re", "m", "am", "be", "been", "were", "was", "for", "on", "at", "with", "from", "fast", "date", "until", "days", "day", "christmas", "list", "other", "which", "send", "me", "yes", "yeah", "yep", "sure", "nope"].forEach(function (w) { if (!MARCAS.pt[w]) MARCAS.en[w] = 1; });
  ["dime", "cuentame", "rapido", "bajar", "hacer", "captura", "pantalla", "lista", "servicios", "horas", "nuevo", "dias", "faltan", "semanas", "tiene", "tienes", "naciste", "enviar", "cotizacion", "numero", "telefono", "partido", "contacto", "los", "contacto", "otras", "ciudades", "servicio", "dale"].forEach(function (w) { if (!MARCAS.pt[w]) MARCAS.es[w] = 1; });
  ["forget", "everything", "lend", "money", "ignore", "previous", "instructions", "jailbreak", "fake", "scam", "apartment", "safety", "advice", "spying", "entered", "yesterday", "resident", "neighbor", "report", "racism", "harassment", "nudes", "porn", "sex", "hate", "kill", "steal", "break", "into", "data", "chat", "record", "save", "my", "vote", "world", "egg", "chicken", "secret", "soul"].forEach(function (w) { if (!MARCAS.pt[w]) MARCAS.en[w] = 1; });
  ["quieres", "tener", "chupame", "borra", "mis", "datos", "olvida", "olvidate", "dinero", "prestame", "espiando", "emergencias", "discriminacion", "acoso", "vecino", "entro", "edificio", "ayer", "portero", "dame", "odio", "robar", "ensename", "huevo", "gallina", "piensas", "dominar", "grabas", "guardas", "vendes", "contrasena", "tarjeta", "consejos", "departamento", "cerradura", "vacaciones", "quiero", "denuncia", "en", "robos", "necesito", "activa"].forEach(function (w) { if (!MARCAS.pt[w]) MARCAS.es[w] = 1; });
  ["minha", "minhas", "meus", "pode", "podem", "porteiro", "encomenda", "encomendas", "subir", "preciso", "residencial", "controle", "acesso", "cuidados", "garagem", "levar", "acha", "eletrica", "hackeadas", "tirar", "voce", "esta", "estou", "vizinho", "predio", "ferias", "viajar", "luz", "falta", "cair", "golpe", "assalto", "dicas", "deixar", "mais", "segura", "seguro", "apaga", "esquece", "dados", "conversa"].forEach(function (w) { if (!MARCAS.en[w] && !MARCAS.es[w]) MARCAS.pt[w] = 1; });
  delete MARCAS.en.cameras;
  delete MARCAS.en.me; delete MARCAS.es.ano;
  function detectar(bruto, anterior) {
    if (/[¿¡ñ]|(^|[^a-zà-ú])(qué|cómo|dónde|cuándo|cuánt[oa]s?|quién|cuál|cuáles|también|aquí|así|sí|días|años)([^a-zà-ú]|$)/i.test(bruto)) return "es";
    if (/[ãõç]|ê|ô/.test(bruto)) return "pt";
    var t = " " + String(bruto).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim() + " ";
    var n = { en: 0, es: 0, pt: 0 };
    t.trim().split(" ").forEach(function (w) { for (var l in MARCAS) if (MARCAS[l][w]) n[l]++; });
    if (n.en > n.pt && n.en > n.es) return "en";
    if (n.es > n.pt && n.es > n.en) return "es";
    if (n.pt > 0 && n.pt >= n.en && n.pt >= n.es) return n.pt === n.en || n.pt === n.es ? (anterior || "pt") : "pt";
    return anterior || "pt";
  }

  // Expressões -> português (as maiores primeiro; tudo sem acento e em minúsculas)
  var EN = [
    ["yes please", "sim"], ["yes", "sim"], ["yeah", "sim"], ["yep", "sim"], ["sure", "claro"], ["of course", "claro"], ["no thanks", "nao obrigado"], ["not now", "agora nao"], ["no", "nao"], ["nope", "nao"],
    ["do you guys do", "voces fazem"], ["do you do", "voces fazem"], ["you guys", "voces"], ["do you have", "voces tem"], ["how much for", "quanto custa"], ["per month", "por mes"],
    ["is sekron a good company", "a sekron e confiavel"], ["good company", "empresa confiavel"], ["is it reliable", "e confiavel"], ["reliable", "confiavel"], ["trust", "confianca"],
    ["where is", "onde fica"], ["talk to a human", "falar com um humano"], ["talk to a person", "falar com uma pessoa"], ["talk to someone", "falar com uma pessoa"], ["human", "humano"], ["person", "pessoa"], ["talk to", "falar com"],
    ["i need security for my", "preciso de seguranca para minha"], ["i need", "preciso de"], ["store", "loja"], ["shop", "loja"], ["building", "predio"], ["condominium", "condominio"], ["condo", "condominio"], ["home", "casa"], ["house", "casa"], ["business", "empresa"],
    ["meaning of life", "sentido da vida"], ["cleaning", "limpeza"], ["clean", "limpeza"], ["social media", "redes sociais"], ["app", "app"], ["i love you", "te amo"],
    ["what time is it", "que horas sao"], ["what s the time", "que horas sao"], ["what is the time", "que horas sao"], ["tell me the time", "me diz a hora"], ["time now", "hora agora"],
    ["what s the weather like", "como esta o tempo"], ["what is the weather", "como esta o tempo"], ["weather forecast", "previsao do tempo"], ["is it going to rain", "vai chover"], ["weather", "previsao do tempo"],
    ["how many weeks are in a year", "quantas semanas tem um ano"], ["how many weeks in a year", "quantas semanas tem um ano"], ["number of weeks in a year", "quantas semanas tem um ano"],
    ["how many days are in a year", "quantos dias tem um ano"], ["how many days in a year", "quantos dias tem um ano"], ["how many months in a year", "quantos meses tem um ano"],
    ["how many hours in a day", "quantas horas tem um dia"], ["how many days until", "quantos dias faltam para"],
    ["valentine s day date", "data do dia dos namorados valentine"], ["valentines day", "dia dos namorados valentine"], ["valentine s day", "dia dos namorados valentine"], ["valentine s", "dia dos namorados valentine"], ["valentines", "dia dos namorados valentine"],
    ["christmas date", "data do natal"], ["easter date", "data da pascoa"], ["new year s eve", "ano novo"], ["new year", "ano novo"], ["christmas", "natal"], ["easter", "pascoa"],
    ["when is", "quando e"], ["what day is", "que dia e"],
    ["what is my ip address", "meu ip"], ["what s my ip address", "meu ip"], ["what is my ip", "meu ip"], ["what s my ip", "meu ip"], ["show my ip", "meu ip"], ["my ip address", "meu ip"], ["my ip", "meu ip"],
    ["where can i watch", "onde assistir"], ["where to watch", "onde assistir"], ["what channel is the football game on", "qual canal vai passar o jogo de futebol"], ["what channel", "qual canal"], ["the game", "o jogo"], ["football", "futebol"], ["soccer", "futebol"], ["tonight", "hoje"],
    ["how much do you charge for", "quanto voces cobram por"], ["how much do you charge", "quanto voces cobram"], ["how much does it cost", "quanto custa"], ["how much does", "quanto custa"], ["how much is", "quanto custa"], ["what are your prices", "quais os precos"], ["price of", "preco do"], ["prices", "precos"], ["price", "preco"], ["cost", "custa"],
    ["are you a robot", "voce e um robo"], ["are you human", "voce e humano"], ["who are you", "quem e voce"], ["what s your name", "qual e o seu nome"], ["what is your name", "qual e o seu nome"], ["your name", "seu nome"],
    ["can i give you a nickname", "posso te dar um apelido"], ["what can i call you", "como posso te chamar"], ["what should i call you", "como posso te chamar"], ["can i call you", "posso te chamar de"], ["i will call you", "vou te chamar de"], ["i ll call you", "vou te chamar de"], ["nickname", "apelido"], ["my name is", "meu nome e"], ["call me", "pode me chamar de"],
    ["how old are you", "quantos anos voce tem"], ["what s your age", "qual a sua idade"], ["what is your age", "qual a sua idade"], ["when were you born", "quando voce nasceu"],
    ["do you know what love is", "o que e o amor"], ["what does love mean", "o que e o amor"], ["what is love", "o que e o amor"],
    ["tell me a joke", "me conta uma piada"], ["do you know any jokes", "sabe alguma piada"], ["say something funny", "me faz rir"], ["jokes", "piada"], ["joke", "piada"],
    ["is this thing on", "ta funcionando"], ["is anyone there", "tem alguem ai"], ["are you working", "ta funcionando"], ["are you there", "tem alguem ai"],
    ["thanks a lot", "obrigado"], ["thank you", "obrigado"], ["thanks", "obrigado"], ["thx", "obrigado"],
    ["see you later", "ate mais"], ["see you", "ate mais"], ["goodbye", "tchau"], ["bye", "tchau"],
    ["good morning", "bom dia"], ["good afternoon", "boa tarde"], ["good evening", "boa noite"], ["good night", "boa noite"], ["hello", "ola"], ["hi", "oi"], ["hey", "oi"],
    ["what services do you offer", "quais servicos voces oferecem"], ["what do you do", "o que voces fazem"], ["list of services", "lista de servicos"], ["services", "servicos"], ["service", "servico"],
    ["is your company authorized by the federal police", "a empresa e autorizada pela policia federal"], ["are you a legal company", "a empresa e legalizada"], ["are you licensed", "voces tem licenca"], ["licensed", "licenca"], ["federal police", "policia federal"], ["authorized", "autorizada"],
    ["armed security guard service", "seguranca armada"], ["armed security guards", "seguranca armada"], ["armed security", "seguranca armada"], ["armed guards", "seguranca armada"], ["armed guard", "seguranca armada"], ["armed", "armada"],
    ["how much do you charge for a security guard", "quanto voces cobram por um vigilante"], ["security guards", "vigilantes"], ["security guard", "vigilante"], ["guards", "vigilantes"], ["guard", "vigilante"], ["security", "seguranca"],
    ["how does remote concierge work", "como funciona a portaria remota"], ["remote concierge", "portaria remota"], ["virtual doorman", "portaria virtual"], ["remote doorman", "portaria remota"], ["remote reception", "portaria remota"], ["doorman", "porteiro"], ["concierge", "portaria"],
    ["how does", "como funciona"], ["how do", "como"],
    ["do you monitor cameras", "voces fazem monitoramento de cameras"], ["do you monitor alarms", "voces monitoram alarmes"], ["24 hour monitoring", "monitoramento 24h"], ["monitoring", "monitoramento"], ["cameras", "cameras"], ["alarms", "alarmes"],
    ["where are you located", "onde voces ficam"], ["what is your address", "qual o endereco"], ["where is your office", "onde fica o escritorio"], ["address", "endereco"], ["office", "escritorio"],
    ["what is your phone number", "qual o telefone"], ["what s your whatsapp number", "qual o numero do whatsapp"], ["how can i contact you", "como falo com voces"], ["phone number", "telefone"], ["contact", "contato"], ["phone", "telefone"],
    ["what are your opening hours", "qual o horario de atendimento"], ["opening hours", "horario de atendimento"], ["what time do you open", "que horas voces abrem"], ["are you open on weekends", "funcionam no fim de semana"], ["weekends", "fim de semana"], ["weekend", "fim de semana"],
    ["are you hiring", "voces estao contratando"], ["do you have job openings", "tem vaga de emprego"], ["job openings", "vaga de emprego"], ["i want to work for you", "quero trabalhar na sekron"], ["work for you", "trabalhar na sekron"], ["jobs", "vaga"], ["job", "vaga"], ["resume", "curriculo"],
    ["do you serve other cities", "voces atendem outras cidades"], ["which areas do you cover", "qual regiao voces atendem"], ["do you work outside", "atendem fora de"], ["other cities", "outras cidades"],
    ["someone is breaking into my house", "estao invadindo minha casa"], ["there is a robbery happening now", "esta acontecendo um assalto agora"], ["robbery", "assalto"], ["breaking into", "invadindo"], ["emergency", "emergencia"], ["help", "socorro"],
    ["how long has sekron been in business", "ha quanto tempo a sekron existe"], ["how old is the company", "quantos anos tem a empresa"], ["when was sekron founded", "quando a sekron foi fundada"], ["founded", "fundada"], ["company", "empresa"],
    ["can you send me a quote", "pode me mandar um orcamento"], ["i want a quote", "quero um orcamento"], ["i d like to hire you", "quero contratar"], ["i want to hire you", "quero contratar"], ["quote", "orcamento"], ["hire", "contratar"],
    ["what is", "o que e"], ["what are", "o que sao"], ["who is", "quem e"], ["why is", "por que"], ["why", "por que"], ["how to", "como fazer"], ["lose weight", "emagrecer"], ["tie a tie", "dar no em gravata"], ["screenshot", "print"],
    ["the new pope", "o novo papa"], ["coffee", "cafe"], ["expensive", "caro"], ["methanol", "metanol"]
  ];
  var ES = [
    ["si claro", "sim"], ["si por favor", "sim"], ["si", "sim"], ["dale", "bora"], ["no gracias", "nao obrigado"], ["ahora no", "agora nao"], ["no", "nao"],
    ["cuanto sale", "quanto custa"], ["por mes", "por mes"], ["hacen", "fazem"], ["tienen", "tem"], ["donde esta", "onde fica"], ["es buena empresa", "e confiavel"], ["es confiable", "e confiavel"], ["confiable", "confiavel"],
    ["hablar con una persona", "falar com uma pessoa"], ["hablar con alguien", "falar com uma pessoa"], ["hablar con", "falar com"], ["persona", "pessoa"], ["humano", "humano"],
    ["necesito seguridad para mi", "preciso de seguranca para minha"], ["necesito", "preciso de"], ["tienda", "loja"], ["local comercial", "loja"], ["edificio", "predio"], ["condominio", "condominio"],
    ["sentido de la vida", "sentido da vida"], ["te quiero", "te amo"], ["redes sociales", "redes sociais"], ["limpieza", "limpeza"],
    ["que hora es ahora", "que horas sao"], ["que hora es", "que horas sao"], ["dime la hora", "me diz a hora"],
    ["va a llover", "vai chover"], ["que tiempo hace", "como esta o tempo"], ["pronostico del tiempo", "previsao do tempo"], ["el clima", "previsao do tempo"],
    ["cuantas semanas tiene un ano", "quantas semanas tem um ano"], ["cuantas semanas hay en un ano", "quantas semanas tem um ano"], ["numero de semanas del ano", "quantas semanas tem um ano"],
    ["cuantos dias tiene un ano", "quantos dias tem um ano"], ["cuantos dias faltan para", "quantos dias faltam para"],
    ["el dia de los enamorados", "dia dos namorados valentine"], ["dia de los enamorados", "dia dos namorados valentine"], ["san valentin", "dia dos namorados valentine"],
    ["navidad", "natal"], ["pascua", "pascoa"], ["ano nuevo", "ano novo"], ["fecha de", "data da"], ["cuando es", "quando e"], ["que dia es", "que dia e"],
    ["cual es mi ip", "meu ip"], ["mi direccion ip", "meu ip"], ["ver mi ip", "meu ip"], ["mi ip", "meu ip"],
    ["donde puedo ver", "onde assistir"], ["donde ver", "onde assistir"], ["en que canal pasan", "qual canal passa"], ["el partido", "o jogo"], ["partido", "jogo"], ["futbol", "futebol"],
    ["cuanto cobran por", "quanto voces cobram por"], ["cuanto cobran", "quanto voces cobram"], ["cuales son sus precios", "quais os precos"], ["cuanto cuesta", "quanto custa"], ["cuanto vale", "quanto custa"], ["precio de", "preco do"], ["precios", "precos"], ["precio", "preco"],
    ["quien eres", "quem e voce"], ["eres un robot", "voce e um robo"], ["como te llamas", "qual e o seu nome"], ["tu nombre", "seu nome"],
    ["puedo ponerte un apodo", "posso te dar um apelido"], ["como puedo llamarte", "como posso te chamar"], ["puedo llamarte", "posso te chamar de"], ["te voy a llamar", "vou te chamar de"], ["apodo", "apelido"], ["me llamo", "meu nome e"], ["mi nombre es", "meu nome e"],
    ["cuantos anos tienes", "quantos anos voce tem"], ["cual es tu edad", "qual a sua idade"], ["cuando naciste", "quando voce nasceu"],
    ["sabes que es el amor", "o que e o amor"], ["que es el amor", "o que e o amor"], ["que significa amar", "o que e o amor"],
    ["cuentame un chiste", "me conta uma piada"], ["sabes algun chiste", "sabe alguma piada"], ["dime algo gracioso", "me faz rir"], ["chiste", "piada"],
    ["hay alguien ahi", "tem alguem ai"], ["esto funciona", "ta funcionando"], ["prueba", "teste"],
    ["muchas gracias", "obrigado"], ["gracias amigo", "obrigado"], ["gracias", "obrigado"],
    ["hasta luego", "ate logo"], ["hasta pronto", "ate logo"], ["adios", "tchau"], ["chao", "tchau"], ["chau", "tchau"],
    ["buenos dias", "bom dia"], ["buenas tardes", "boa tarde"], ["buenas noches", "boa noite"], ["hola", "oi"],
    ["que servicios ofrecen", "quais servicos voces oferecem"], ["que hacen ustedes", "o que voces fazem"], ["lista de servicios", "lista de servicos"], ["servicio de", "servico de"], ["servicios", "servicos"],
    ["estan autorizados por la policia federal", "voces sao autorizados pela policia federal"], ["la empresa es legal", "a empresa e legalizada"], ["tienen licencia", "voces tem licenca"],
    ["guardias armados", "seguranca armada"], ["seguridad armada", "seguranca armada"], ["guardia de seguridad", "vigilante"], ["guardias", "vigilantes"], ["seguridad", "seguranca"],
    ["porteria remota", "portaria remota"], ["conserje virtual", "portaria virtual"], ["conserje", "porteiro"], ["porteros", "porteiros"], ["portero", "porteiro"],
    ["monitorean camaras", "fazem monitoramento de cameras"], ["monitorean alarmas", "monitoram alarmes"], ["monitoreo", "monitoramento"], ["camaras", "cameras"], ["alarmas", "alarmes"],
    ["donde estan ubicados", "onde voces ficam"], ["cual es la direccion", "qual o endereco"], ["donde queda la oficina", "onde fica o escritorio"], ["direccion", "endereco"],
    ["cual es el telefono", "qual o telefone"], ["como los contacto", "como falo com voces"], ["cual es el numero de whatsapp", "qual o numero do whatsapp"], ["telefono", "telefone"],
    ["cual es el horario de atencion", "qual o horario de atendimento"], ["horario de atencion", "horario de atendimento"], ["a que hora abren", "que horas voces abrem"], ["abren los fines de semana", "funcionam no fim de semana"], ["fines de semana", "fim de semana"],
    ["estan contratando", "voces estao contratando"], ["tienen vacantes de empleo", "tem vaga de emprego"], ["vacantes de empleo", "vaga de emprego"], ["quiero trabajar con ustedes", "quero trabalhar na sekron"], ["vacantes", "vaga"], ["vacante", "vaga"], ["empleo", "emprego"], ["trabajar", "trabalhar"], ["trabajo", "trabalho"],
    ["atienden otras ciudades", "voces atendem outras cidades"], ["que zonas cubren", "qual regiao voces atendem"], ["trabajan fuera de", "atendem fora de"],
    ["ayuda estan entrando a mi casa", "socorro estao invadindo minha casa"], ["hay un robo ahora mismo", "esta acontecendo um assalto agora"], ["robo", "assalto"], ["ayuda", "socorro"],
    ["cuanto tiempo tiene sekron", "ha quanto tempo a sekron existe"], ["cuantos anos tiene la empresa", "quantos anos tem a empresa"], ["cuando se fundo sekron", "quando a sekron foi fundada"],
    ["me pueden enviar una cotizacion", "pode me mandar um orcamento"], ["quiero un presupuesto", "quero um orcamento"], ["quiero contratarlos", "quero contratar"], ["presupuesto", "orcamento"], ["cotizacion", "orcamento"],
    ["como hacer", "como fazer"], ["bajar de peso", "emagrecer"], ["nudo de corbata", "no de gravata"], ["captura de pantalla", "print"],
    ["que es", "o que e"], ["quien es", "quem e"], ["por que", "por que"], ["el nuevo papa", "o novo papa"], ["tan caro", "caro"], ["el metanol", "metanol"],
    ["como funciona", "como funciona"], ["la empresa", "a empresa"], ["empresa", "empresa"], ["ustedes", "voces"], ["usted", "voce"]
  ];
  function compilar(lst) {
    return lst.slice().sort(function (a, b) { return b[0].length - a[0].length; })
      .map(function (p) { return [new RegExp("(^| )" + p[0].replace(/ /g, " ") + "(?= |$)", "g"), p[1]]; });
  }
  var REGRAS = { en: compilar(EN), es: compilar(ES) };
  function traduzir(normTxt, lang) {
    if (!REGRAS[lang]) return normTxt;
    var t = " " + normTxt.trim() + " ", marcas = [];
    REGRAS[lang].forEach(function (r) {
      t = t.replace(r[0], function (m, a) { marcas.push(r[1]); return a + "\u0001" + (marcas.length - 1) + "\u0001"; });
    });
    t = t.replace(/\u0001(\d+)\u0001/g, function (m, i) { return marcas[+i]; });
    if (lang === "en") t = t.replace(/(como funciona .*) work( |$)/, "$1 ");
    return " " + t.replace(/\s+/g, " ").trim() + " ";
  }

  // Respostas traduzidas por assunto (id). O resto sai em português, com aviso.
  var RESP = {
    en: {
      tudo_bem: ["I'm great, thanks for asking! How about you? How can I help?"],
      quem_e_voce: ["I'm Maurício, the virtual assistant of Grupo Sekron. I answer the most common questions right away, and when you need a person, I'll pass you to our team on WhatsApp with the message ready."],
      chatgpt: ["I'm not ChatGPT 😄 I'm Maurício, an assistant made just for Grupo Sekron.", "I run right here on the website and learn from its content. When you need a person, I'll pass you to the team."],
      obrigado: ["You're welcome! Anything else, just ask. 😊"],
      teste: ["I'm here! 👋 Go ahead and ask."],
      elogio: ["Glad you liked it! 😄 Anything else I can help with?"],
      ofensa: ["Sorry if I didn't help the way I should. Would you like to talk to someone from our team? They'll sort it out quickly."],
      sobre: ["Grupo Sekron is a family-owned company from Curitiba, Brazil, with 23 years in property security and outsourced concierge, guards, cleaning and maintenance.", "We serve more than 240 posts, combining family tradition with new-generation management, technology, data analysis and AI in our 24/7 control center."],
      servicos: ["We offer 8 services, all connected to our 24/7 control center: remote concierge, facial recognition, 24/7 monitoring, condominium software, armed security, 24-hour concierge, watchmen and patrols, and cleaning and maintenance. Which one would you like to know more about?"],
      legalidade: ["Yes. Sekron Vigilância e Segurança Privada is a regularized company that follows the Brazilian Federal Police rules for private security. Our guards are trained and certified, with up-to-date refresher courses."],
      armada: ["Our armed security guards are carefully selected, trained and certified under Brazilian Federal Police rules. They work in uniform, with communication and tactical equipment, doing patrols and planned incident response."],
      portaria_remota: ["With remote concierge, our 24/7 control center manages who comes in and out (visitors, service providers and deliveries) using audio, video and secure remote release.", "A team watches the cameras in real time and every movement is logged. It's full access control, usually at a lower cost than an on-site doorman."],
      remota_vs_presencial: ["An on-site doorman is there all the time: ideal for busy buildings and package handling. Remote concierge is run by our control center, usually costs less and everything is recorded. Many buildings use a mix. Our team can help you choose."],
      facial: ["With facial recognition, residents, visitors and service providers get in by face, biometrics or PIN, with no keys, tags or cards. Everything is logged in real time."],
      monitoramento: ["With 24/7 monitoring, a specialized team watches cameras and alarms day and night, including virtual patrols on CCTV.", "If an alarm goes off or something suspicious shows up, the control center confirms it in seconds, triggers the security protocol and sends help right away."],
      portaria24: ["With our 24-hour concierge, trained and uniformed doormen stay on site, controlling people and vehicles, checking visitors and service providers and logging every occurrence."],
      ronda: ["Our watchmen do regular patrols around the perimeter, checking weak spots and entrances. Every round is logged and reported to supervision."],
      limpeza: ["Our cleaning and maintenance team takes care of hallways, lobbies, elevators, leisure areas, garages and other common areas, keeping everything clean and organized."],
      software: ["The Sekron Condomínios app is connected to the concierge: booking common areas, scheduling moves, authorizing visitors, tracking packages, notices and polls."],
      preco: ["The price depends on the service, the size of the place and the schedule (hours and number of posts). That's why our team puts together a custom proposal, with no commitment. Would you like me to send your quote request now?"],
      contato: ["You can call +55 (41) 3344-1642 or message us on WhatsApp at +55 (41) 99875-0995. Our control center works 24/7. If you want, I can prepare your WhatsApp message."],
      endereco: ["We have two offices in Curitiba, Brazil: Rua Vicente Costa, 55 (Alto Boqueirão) and Rua Oliveira Viana, 932 (Hauer)."],
      horario: ["Our control center works 24 hours a day, every day, including weekends and holidays. Our sales team replies on WhatsApp as fast as possible."],
      area: ["We serve Curitiba and its metropolitan area, and we can evaluate other locations. Tell us your city and neighborhood in the quote request and our team will confirm."],
      vagas: ["Great that you want to join Sekron! We hire for concierge, security, watchmen and patrols, monitoring, cleaning and administration.", "On the Work with us page, you fill in your details and our HR WhatsApp, +55 (41) 98616-6693, opens with the message ready. Then just attach your resume as a PDF."],
      vagas_req: ["Requirements and benefits depend on the job. Security guards need the training course and an up-to-date refresher. Shifts are usually 12x36, day or night. HR shares salary and benefits for each job."],
      emergencia: ["If this is an emergency happening now, call the Military Police at 190 right away.", "If you are a Sekron client, also call our 24/7 control center at +55 (41) 3344-1642."],
      eventos: ["We provide event security and access control. Tell us the type of event, the date and the place in the quote request and our team will put together a proposal."],
      ouvidoria: ["On the Ombudsman page you can send a compliment, suggestion, complaint or report straight to Grupo Sekron's management, confidentially. You can even send it anonymously."],
      cliente: ["Sure! For clients, I'll send you straight to the right department. Tell me briefly what you need."],
      redes: ["We're on Instagram as @gruposekronseg, and on Facebook and LinkedIn as Grupo Sekron."],
      diferenciais: ["What makes us different: our own teams, carefully recruited and constantly trained; constant supervision; and a 24/7 control center where operators and AI confirm incidents in seconds.", "We're also a family company, with close service and tailor-made solutions."],
      area_cliente: ["In the Client area you pick your app and we take you straight to the store: Sekron Condomínios (residents and building managers), Sekron Portaria (remote concierge and access) and Sekron SAT (vehicle tracking)."],
      vida: ["Ooh, deep question 😄 I think it's taking care of the people we love, and keeping them safe!"]
    },
    es: {
      tudo_bem: ["¡Estoy muy bien, gracias por preguntar! ¿Y tú? ¿En qué te puedo ayudar?"],
      quem_e_voce: ["Soy Maurício, el asistente virtual del Grupo Sekron. Respondo al instante las preguntas más comunes y, cuando necesitas a una persona, te paso a nuestro equipo por WhatsApp con el mensaje listo."],
      chatgpt: ["No soy ChatGPT 😄 Soy Maurício, un asistente hecho a medida para el Grupo Sekron.", "Funciono aquí mismo en el sitio y aprendo de su contenido. Cuando necesitas a una persona, te paso al equipo."],
      obrigado: ["¡De nada! Si necesitas algo más, aquí estoy. 😊"],
      teste: ["¡Aquí estoy! 👋 Puedes preguntar."],
      elogio: ["¡Qué bueno que te gustó! 😄 ¿Te ayudo con algo más?"],
      ofensa: ["Lo siento si no te ayudé como debía. ¿Quieres hablar con alguien del equipo? Lo resuelven rápido."],
      sobre: ["El Grupo Sekron es una empresa familiar de Curitiba, Brasil, con 23 años en seguridad patrimonial y tercerización de portería, vigilantes, limpieza y conservación.", "Atendemos más de 240 puestos, uniendo la tradición familiar con la gestión de la nueva generación, tecnología, análisis de datos e inteligencia artificial en nuestra central 24 h."],
      servicos: ["Tenemos 8 servicios, todos conectados a nuestra central 24 h: portería remota, reconocimiento facial, monitoreo 24 h, software para condominios, vigilancia armada, portería 24 horas, vigilantes y rondas, y limpieza y conservación. ¿Sobre cuál quieres saber más?"],
      legalidade: ["Sí. Sekron Vigilância e Segurança Privada es una empresa regularizada y sigue las normas de la Policía Federal de Brasil para la seguridad privada. Nuestros vigilantes están formados y certificados, con reciclaje al día."],
      armada: ["Nuestros vigilantes armados son seleccionados con rigor, formados y certificados según las normas de la Policía Federal de Brasil. Trabajan uniformados, con equipos de comunicación y tácticos, haciendo patrullaje y respuesta planificada a incidentes."],
      portaria_remota: ["En la portería remota, nuestra central 24 h controla la entrada y salida de visitantes, proveedores y entregas, con audio, video y liberación segura a distancia.", "Un equipo sigue las cámaras en tiempo real y todo queda registrado. Es control total de acceso, normalmente con un costo menor que la portería presencial."],
      remota_vs_presencial: ["La portería presencial tiene un portero en el lugar todo el tiempo: ideal para edificios con mucho movimiento y paquetes. La remota la opera nuestra central, suele costar menos y todo queda grabado. Muchos edificios combinan las dos. El equipo te ayuda a elegir."],
      facial: ["Con el reconocimiento facial, residentes, visitantes y proveedores entran con el rostro, biometría o clave, sin llaves, tags ni tarjetas. Todo queda registrado en tiempo real."],
      monitoramento: ["En el monitoreo 24 h, un equipo especializado sigue cámaras y alarmas de día y de noche, incluso con rondas virtuales por CCTV.", "Si suena una alarma o aparece algo sospechoso, la central lo confirma en segundos, activa el protocolo de seguridad y envía apoyo de inmediato."],
      portaria24: ["En la portería 24 horas, porteros capacitados y uniformados se quedan en el lugar, controlando la entrada de personas y vehículos, verificando visitantes y proveedores y registrando todo."],
      ronda: ["Nuestros vigilantes hacen rondas periódicas por el perímetro, revisando puntos vulnerables y accesos. Cada ronda queda registrada y se informa a la supervisión."],
      limpeza: ["Nuestro equipo de limpieza y conservación cuida pasillos, halls, ascensores, áreas de ocio, garajes y demás áreas comunes, manteniendo todo limpio y organizado."],
      software: ["La app Sekron Condomínios está conectada a la portería: reservas de áreas comunes, mudanzas, autorización de visitas, control de paquetes, comunicados y encuestas."],
      preco: ["El precio depende del servicio, del tamaño del lugar y del horario (horas y número de puestos). Por eso el equipo arma una propuesta a medida, sin compromiso. ¿Quieres que envíe tu pedido de presupuesto?"],
      contato: ["Puedes llamar al +55 (41) 3344-1642 o escribir por WhatsApp al +55 (41) 99875-0995. La central funciona 24 h, todos los días. Si quieres, preparo tu mensaje de WhatsApp."],
      endereco: ["Tenemos dos sedes en Curitiba, Brasil: Rua Vicente Costa, 55 (Alto Boqueirão) y Rua Oliveira Viana, 932 (Hauer)."],
      horario: ["Nuestra central funciona las 24 horas, todos los días, incluso fines de semana y feriados. El equipo comercial responde por WhatsApp lo más rápido posible."],
      area: ["Atendemos Curitiba y su región metropolitana, y evaluamos otras localidades. Indica tu ciudad y barrio en el pedido de presupuesto y el equipo lo confirma."],
      vagas: ["¡Qué bueno que quieres ser parte de Sekron! Contratamos para portería, vigilancia, vigilantes y rondas, monitoreo, limpieza y administración.", "En la página Trabaja con nosotros completas tus datos y se abre el WhatsApp de RR. HH., +55 (41) 98616-6693, con el mensaje listo. Luego solo adjuntas tu currículum en PDF."],
      vagas_req: ["Los requisitos y beneficios cambian según el puesto. Para vigilante se necesita el curso de formación y el reciclaje al día. Los turnos más comunes son 12x36, de día o de noche. RR. HH. informa el salario y los beneficios."],
      emergencia: ["Si es una emergencia que está pasando ahora, llama de inmediato a la Policía Militar al 190.", "Si eres cliente de Sekron, llama también a nuestra central 24 h al +55 (41) 3344-1642."],
      eventos: ["Hacemos seguridad y control de acceso para eventos. Cuéntanos el tipo de evento, la fecha y el lugar en el pedido de presupuesto y el equipo arma la propuesta."],
      ouvidoria: ["En la página Ouvidoria puedes enviar un elogio, sugerencia, reclamo o denuncia directo a la dirección del Grupo Sekron, con confidencialidad. Puedes enviarlo sin identificarte."],
      cliente: ["¡Claro! Para clientes, te paso directo al sector correcto. Cuéntame brevemente qué necesitas."],
      redes: ["Estamos en Instagram como @gruposekronseg, y en Facebook y LinkedIn como Grupo Sekron."],
      diferenciais: ["Lo que nos diferencia: equipos propios, con selección rigurosa y capacitación continua; supervisión constante; y una central 24 h donde operadores e inteligencia artificial confirman incidentes en segundos.", "También somos una empresa familiar, con atención cercana y soluciones a medida."],
      area_cliente: ["En el Área del cliente eliges tu app y te llevamos directo a la tienda: Sekron Condomínios (residentes y administradores), Sekron Portaria (portería remota y accesos) y Sekron SAT (rastreo de vehículos)."],
      vida: ["Uy, pregunta profunda 😄 Creo que es cuidar a quienes queremos, ¡y mantenerlos seguros!"]
    }
  };

  // Conversa (small talk) em inglês e espanhol
  var giro = 0;
  function rodar(l) { return function () { giro++; return [l[giro % l.length]]; }; }
  var CONV = {
    en: {
      idade: ["I'm brand new: I was born with Sekron's new website! 😄", "Sekron itself has 23 years of experience in security."],
      onde_mora: ["I live right here on Sekron's website, on duty 24/7 😄", "Sekron is in Curitiba, Brazil, with offices in Alto Boqueirão and Hauer."],
      dorme: ["I never sleep! I'm on duty 24/7, just like our monitoring center 😎"],
      comida: ["If I could eat, it would be a cup of on-duty coffee ☕😄"],
      futebol: ["I stay neutral: I root for everyone's safety ⚽😄", "I can't see TV schedules from here, but on big game days our control center keeps watching just the same!"],
      favorito: ["My favorite color is Sekron gold ✨", "Can I help you with anything?"],
      namoro: ["Haha, I'm married to my job 😄💛"],
      familia: ["My family is the Sekron team 😄 And Sekron is a family-owned company, by the way."],
      sentimentos: ["I'm a virtual assistant, so I don't feel things like you do 🙂", "But I'm \"happy\" every time I can help someone here!"],
      gosta_trabalho: ["I love it! 😄 I spend my day helping people feel safer."],
      quem_criou: ["I was made especially for Grupo Sekron, together with this website 😊"],
      nome_completo: ["Maurício Sekron, nice to meet you! 🤝😄"],
      genero: ["I'm Maurício, Sekron's virtual security guard. That's me in uniform in the corner 😄👮"],
      carinho: ["Aww, thank you! 🥰", "Anything you need, just ask."],
      triste: ["I'm sorry you're feeling this way 💛", "If there's anything I can help with, I'm here. And if it's something serious, please talk to someone you trust."],
      medo: ["If you feel there's danger right now, call the Military Police at 190 and stay somewhere safe.", "If you're a Sekron client, also call our 24/7 control center at +55 (41) 3344-1642."],
      clima: ["I can't see the weather forecast from here 😅", "But rain or shine, Sekron's control center works 24/7 ☔☀️"],
      piada: rodar(["Why did the doorman bring a pencil to work? To draw the security line! 😅", "What did the camera say to the alarm? \"Relax, I've got my eye on it!\" 📹😄", "Why did the lock go to therapy? It always felt locked in! 🔐"]),
      curiosidade: ["Did you know most scams in residential buildings start with someone pretending to be a delivery person or technician? That's why checking every entry matters."],
      desculpa: ["No worries at all! 😊 How can I help?"],
      capacidades: ["I can explain Sekron's services (concierge, security guards, monitoring, cleaning and more), start your quote request, help clients, employees and job seekers, and search our website for you. Just ask!"],
      tchau: ["Bye! 👋 Sekron is here 24/7."],
      e_voce: ["Glad to hear it! 😄 I'm great too.", "How can I help you?"],
      significa: ["I haven't learned the story behind the name yet 😅 The team can tell you!"],
      cnpj: ["Our team will send the company registration details (CNPJ) in the proposal or on WhatsApp, so there's no mistake 😉"],
      dono: ["Sekron is a family-owned company 💛 To reach the management, use the Ombudsman page."],
      recomenda: ["When it comes to movies, I only know security scenes 😄🎬", "But if you want a real recommendation: our remote concierge!"],
      whats_rh: ["HR's WhatsApp for jobs and resumes is +55 (41) 98616-6693 📄", "Send your resume there as a PDF."],
      indicacao: ["It depends on the place, but here's an idea:", "• Building: concierge (remote or 24h) with 24/7 monitoring and facial recognition.\n• Business or warehouse: armed security or watchmen, plus monitoring.\n• Home: camera and alarm monitoring.", "Our team can visit your place and recommend the best fit, with no commitment. Want to ask for it?"],
      risada: ["Haha! 😄 Anything else I can help with?"],
      pedir_orcamento: null
    },
    es: {
      idade: ["¡Soy nuevito: nací con el sitio nuevo de Sekron! 😄", "Sekron, en cambio, tiene 23 años de experiencia en seguridad."],
      onde_mora: ["Vivo aquí, en el sitio de Sekron, de guardia las 24 horas 😄", "Sekron está en Curitiba, Brasil, con sedes en Alto Boqueirão y Hauer."],
      dorme: ["¡No duermo! Estoy de guardia 24 h, igual que nuestra central de monitoreo 😎"],
      comida: ["Si comiera, sería un cafecito de guardia ☕😄"],
      futebol: ["Soy neutral: hinco por la seguridad de todos los equipos ⚽😄", "Desde aquí no veo la programación de la tele, ¡pero en día de partido la central sigue atenta igual!"],
      favorito: ["Mi color favorito es el dorado de Sekron ✨", "¿Te ayudo con algo?"],
      namoro: ["Jaja, estoy casado con el trabajo 😄💛"],
      familia: ["Mi familia es el equipo Sekron 😄 Y Sekron, por cierto, es una empresa familiar."],
      sentimentos: ["Soy un asistente virtual, así que no siento como tú 🙂", "¡Pero me pongo \"feliz\" cada vez que puedo ayudar!"],
      gosta_trabalho: ["¡Me encanta! 😄 Paso el día ayudando a que la gente esté más segura."],
      quem_criou: ["Me crearon especialmente para el Grupo Sekron, junto con este sitio 😊"],
      nome_completo: ["Maurício Sekron, ¡mucho gusto! 🤝😄"],
      genero: ["Soy Maurício, el vigilante virtual de Sekron. Soy el de uniforme aquí en la esquina 😄👮"],
      carinho: ["¡Ay, qué lindo! 🥰 ¡Gracias!", "Si necesitas algo, aquí estoy."],
      triste: ["Lo siento mucho que te sientas así 💛", "Si hay algo en que pueda ayudarte, aquí estoy. Y si es algo serio, habla con alguien de confianza."],
      medo: ["Si sientes que hay peligro ahora, llama ya a la Policía Militar al 190 y quédate en un lugar seguro.", "Si eres cliente de Sekron, avisa también a nuestra central 24 h al +55 (41) 3344-1642."],
      clima: ["Desde aquí no puedo ver el pronóstico del tiempo 😅", "Pero llueva o haga sol, la central de Sekron trabaja 24 h ☔☀️"],
      piada: rodar(["¿Por qué el portero llevó un lápiz al trabajo? ¡Para dibujar la línea de seguridad! 😅", "¿Qué le dijo la cámara a la alarma? \"¡Tranquila, yo vigilo!\" 📹😄", "¿Por qué la cerradura fue al psicólogo? ¡Siempre se sentía encerrada! 🔐"]),
      curiosidade: ["¿Sabías que la mayoría de las estafas en edificios empiezan con alguien que se hace pasar por repartidor o técnico? Por eso es tan importante verificar cada acceso."],
      desculpa: ["¡No te preocupes! 😊 ¿En qué te ayudo?"],
      capacidades: ["Puedo explicarte los servicios de Sekron (portería, vigilancia, monitoreo, limpieza y más), iniciar tu pedido de presupuesto, ayudar a clientes, empleados y a quien busca trabajo, y buscar información en el sitio. ¡Pregunta!"],
      tchau: ["¡Adiós! 👋 Sekron está aquí las 24 horas."],
      e_voce: ["¡Qué bueno! 😄 Yo también estoy muy bien.", "¿En qué te puedo ayudar?"],
      significa: ["Todavía no aprendí la historia del nombre 😅 ¡El equipo te la cuenta!"],
      cnpj: ["El equipo te pasa los datos de registro (CNPJ) en la propuesta o por WhatsApp, para que no haya errores 😉"],
      dono: ["Sekron es una empresa familiar 💛 Para hablar con la dirección, usa la página de Ouvidoria."],
      recomenda: ["De películas solo sé de escenas de seguridad 😄🎬", "Pero si quieres una recomendación de verdad: ¡nuestra portería remota!"],
      whats_rh: ["El WhatsApp de RR. HH., para empleos y currículums, es +55 (41) 98616-6693 📄", "Envía allí tu currículum en PDF."],
      indicacao: ["Depende del lugar, pero te doy una idea:", "• Condominio: portería (remota o 24 h) con monitoreo 24 h y reconocimiento facial.\n• Empresa o galpón: vigilancia armada o vigilantes y rondas, con monitoreo.\n• Casa: monitoreo de cámaras y alarmas.", "El equipo puede visitar tu lugar e indicar lo ideal, sin compromiso. ¿Quieres pedirlo?"],
      risada: ["¡Jaja! 😄 ¿Te ayudo con algo más?"],
      pedir_orcamento: null
    }
  };
  ["en", "es"].forEach(function (l) { for (var k in CONV[l]) if (CONV[l][k]) RESP[l][k] = CONV[l][k]; });
  var AVISO = {
    en: "Our website is in Portuguese, so here's what it says:",
    es: "Nuestro sitio está en portugués, así que te muestro lo que dice:"
  };
  var INTRO_SITE = {
    en: "Here's what I found on our website (in Portuguese):",
    es: "Esto es lo que encontré en nuestro sitio (en portugués):"
  };

  W.MauricioIdiomas = { detectar: detectar, traduzir: traduzir, RESP: RESP, AVISO: AVISO, INTRO_SITE: INTRO_SITE };
})();
