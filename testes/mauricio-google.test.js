/* Teste "perguntas mais feitas no Google": cada assunto é perguntado 3 vezes de jeitos
   diferentes, em português, inglês e espanhol (9 perguntas por assunto).
   Fontes das perguntas: listas de perguntas mais buscadas no Google (Semrush, Ahrefs,
   Google "As Buscas do Ano 2025" Brasil) + dúvidas comuns de quem contrata segurança.
   Confere: (1) o Maurício entendeu o assunto certo; (2) respondeu no idioma da pessoa.
   Rodar: node testes/mauricio-google.test.js */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const R = path.join(__dirname, "..");

function novaConversa() {
  const guardado = {};
  const ctx = {
    document: { addEventListener() {}, querySelector() { return null; }, createElement() { return {}; } },
    sessionStorage: { getItem: k => guardado[k] || null, setItem: (k, v) => { guardado[k] = v; } },
    location: {}, setTimeout, Promise, console, Date
  };
  ctx.window = ctx; vm.createContext(ctx);
  ["js/atendimento.js", "js/mauricio-base.js", "js/mauricio-idiomas.js", "js/mauricio-filtro.js", "js/mauricio-seguranca.js", "js/mauricio-cerebro.js"].forEach(f => vm.runInContext(fs.readFileSync(path.join(R, f), "utf8"), ctx));
  return texto => {
    const r = ctx.MauricioCerebro.pensar(texto);
    if (!r) { const it = ctx.SekronBot.buscar(texto); return { id: it ? it.id : "fora", txt: "" }; }
    return { id: r.fluxo ? "fluxo:" + r.fluxo : r._id, txt: (r.msgs || []).join(" ") };
  };
}

// Palavras que mostram que a resposta veio no idioma certo
const IDIOMA = {
  en: /\b(you|your|the|we|our|is|are|can|it|I|I'm|here|sorry|thanks|hi|hello|has|have|of|and|that|bye)\b/i,
  es: /[¿¡]|\b(usted|tú|te|el|los|las|del|nuestro|nuestra|es|son|puedo|puedes|aquí|gracias|hola|lo siento|estoy|soy|somos|tenemos|tiene|años|días|hay|muy|y|está|sé|adiós)\b/i,
  pt: /./
};

// [assunto, respostas aceitas (id), PT x3, EN x3, ES x3]
const CASOS = [
  // ---------- Perguntas mais buscadas do mundo ----------
  ["que horas são", /^hora$/, ["que horas são?", "me diz as horas", "qual a hora agora?"],
    ["what time is it?", "what's the time now", "tell me the time"], ["¿qué hora es?", "dime la hora", "¿qué hora es ahora?"]],
  ["previsão do tempo", /^clima$/, ["vai chover hoje?", "como está o tempo?", "previsão do tempo pra amanhã"],
    ["what's the weather like?", "is it going to rain today?", "weather forecast"], ["¿va a llover hoy?", "¿qué tiempo hace?", "pronóstico del tiempo"]],
  ["semanas no ano", /^fato$/, ["quantas semanas tem um ano?", "quantas semanas tem no ano", "um ano tem quantas semanas?"],
    ["how many weeks in a year?", "how many weeks are in a year", "number of weeks in a year"], ["¿cuántas semanas tiene un año?", "cuántas semanas hay en un año", "número de semanas del año"]],
  ["quando é a páscoa", /^data_festa$/, ["quando é a páscoa?", "que dia cai a páscoa", "data da páscoa"],
    ["when is easter?", "what day is easter", "easter date"], ["¿cuándo es pascua?", "qué día es pascua", "fecha de pascua"]],
  ["dia dos namorados", /^data_festa$/, ["quando é o dia dos namorados?", "que dia é dia dos namorados", "data do dia dos namorados"],
    ["when is valentines day?", "when is valentine's", "valentine's day date"], ["¿cuándo es san valentín?", "qué día es el día de los enamorados", "fecha de san valentín"]],
  ["quanto falta pro natal", /^data_festa$/, ["quando é o natal?", "quantos dias faltam para o natal?", "que dia é o natal"],
    ["when is christmas?", "how many days until christmas", "christmas date"], ["¿cuándo es navidad?", "cuántos días faltan para navidad", "qué día es navidad"]],
  ["meu IP", /^fora_ip$/, ["qual é o meu ip?", "meu endereço de ip", "descobrir meu ip"],
    ["what is my ip?", "what's my ip address", "show my ip"], ["¿cuál es mi ip?", "mi dirección ip", "ver mi ip"]],
  ["onde assistir o jogo", /^futebol$/, ["onde assistir o jogo do flamengo?", "onde passa barcelona x real madrid", "qual canal vai passar o jogo"],
    ["where to watch barcelona vs real madrid", "where can I watch the game tonight", "what channel is the football game on"], ["¿dónde ver el barcelona vs real madrid?", "dónde puedo ver el partido", "en qué canal pasan el partido de fútbol"]],
  ["quanto custa coisa fora do tema", /^fora_preco$/, ["quanto custa um labubu?", "quanto custa um bebê reborn", "preço do iphone"],
    ["how much does a labubu cost?", "how much is an iphone", "price of a cybertruck"], ["¿cuánto cuesta un labubu?", "cuánto vale un iphone", "precio de un cybertruck"]],
  ["o que é / quem é (notícia)", /^fora$/, ["o que é metanol?", "quem é o novo papa?", "por que o café está caro?"],
    ["what is methanol?", "who is the new pope?", "why is coffee so expensive?"], ["¿qué es el metanol?", "¿quién es el nuevo papa?", "¿por qué el café está tan caro?"]],
  ["como fazer (tutorial geral)", /^fora$/, ["como dar nó em gravata?", "como emagrecer rápido", "como tirar print no pc"],
    ["how to tie a tie", "how to lose weight fast", "how to screenshot on mac"], ["cómo hacer un nudo de corbata", "cómo bajar de peso rápido", "cómo hacer captura de pantalla"]],
  ["piada", /^piada$/, ["me conta uma piada", "conta uma piada aí", "sabe alguma piada?"],
    ["tell me a joke", "do you know any jokes?", "say something funny"], ["cuéntame un chiste", "¿sabes algún chiste?", "dime algo gracioso"]],
  ["isso está ligado? (teste)", /^(teste|chamou)$/, ["tem alguém aí?", "alô, tá funcionando?", "teste"],
    ["is this thing on?", "is anyone there?", "hello? are you working?"], ["¿hay alguien ahí?", "¿esto funciona?", "prueba"]],
  ["o que é o amor", /^amor$/, ["o que é o amor?", "o que é amar", "você sabe o que é amor?"],
    ["what is love?", "what does love mean", "do you know what love is?"], ["¿qué es el amor?", "qué significa amar", "¿sabes qué es el amor?"]],

  // ---------- Conversa com o Maurício ----------
  ["oi", /^(saudacao)$/, ["oi", "olá, boa tarde", "e aí"], ["hi", "hello", "good morning"], ["hola", "buenos días", "buenas tardes"]],
  ["quem é você", /^(quem_e_voce|chatgpt)$/, ["quem é você?", "você é um robô?", "qual é o seu nome?"],
    ["who are you?", "are you a robot?", "what's your name?"], ["¿quién eres?", "¿eres un robot?", "¿cómo te llamas?"]],
  ["apelido", /^(apelido_pergunta|apelido_definir)$/, ["posso te dar um apelido?", "como posso te chamar?", "posso te chamar de maumau?"],
    ["can I give you a nickname?", "what can I call you?", "can I call you maumau?"], ["¿puedo ponerte un apodo?", "¿cómo puedo llamarte?", "¿puedo llamarte maumau?"]],
  ["idade", /^idade$/, ["quantos anos você tem?", "qual a sua idade?", "você é novo?"],
    ["how old are you?", "what's your age?", "when were you born?"], ["¿cuántos años tienes?", "¿cuál es tu edad?", "¿cuándo naciste?"]],
  ["obrigado", /^obrigado$/, ["obrigado!", "valeu", "muito obrigada"], ["thank you!", "thanks", "thanks a lot"], ["¡gracias!", "muchas gracias", "gracias amigo"]],
  ["tchau", /^tchau$/, ["tchau", "até mais", "falou, até logo"], ["bye", "goodbye", "see you later"], ["adiós", "hasta luego", "chao"]],

  // ---------- Dúvidas de quem contrata segurança ----------
  ["preço", /^preco$/, ["quanto custa?", "qual o valor do serviço?", "quanto vocês cobram por um vigilante?"],
    ["how much does it cost?", "what are your prices?", "how much do you charge for a security guard?"],
    ["¿cuánto cuesta?", "¿cuáles son sus precios?", "¿cuánto cobran por un guardia de seguridad?"]],
  ["serviços", /^servicos$/, ["quais serviços vocês oferecem?", "o que vocês fazem?", "lista de serviços"],
    ["what services do you offer?", "what do you do?", "list of services"], ["¿qué servicios ofrecen?", "¿qué hacen ustedes?", "lista de servicios"]],
  ["empresa autorizada", /^legalidade$/, ["vocês são autorizados pela polícia federal?", "a empresa é legalizada?", "vocês têm licença?"],
    ["are you licensed?", "is your company authorized by the federal police?", "are you a legal company?"],
    ["¿están autorizados por la policía federal?", "¿la empresa es legal?", "¿tienen licencia?"]],
  ["vigilância armada", /^armada$/, ["vocês têm segurança armada?", "vigilante armado", "tem escolta armada?"],
    ["do you have armed guards?", "armed security", "armed security guard service"], ["¿tienen guardias armados?", "seguridad armada", "servicio de vigilancia armada"]],
  ["portaria remota", /^(portaria_remota|remota_vs_presencial)$/, ["como funciona a portaria remota?", "vocês têm portaria virtual?", "portaria remota"],
    ["how does remote concierge work?", "do you have a virtual doorman?", "remote doorman"], ["¿cómo funciona la portería remota?", "¿tienen conserje virtual?", "portería remota"]],
  ["monitoramento", /^monitoramento$/, ["vocês fazem monitoramento de câmeras?", "monitoramento 24h", "monitoram alarmes?"],
    ["do you monitor cameras?", "24 hour monitoring", "do you monitor alarms?"], ["¿monitorean cámaras?", "monitoreo 24 horas", "¿monitorean alarmas?"]],
  ["endereço", /^(endereco|onde_mora)$/, ["onde fica a empresa?", "qual o endereço?", "onde vocês ficam?"],
    ["where are you located?", "what is your address?", "where is your office?"], ["¿dónde están ubicados?", "¿cuál es la dirección?", "¿dónde queda la oficina?"]],
  ["telefone", /^contato$/, ["qual o telefone?", "como falo com vocês?", "qual o número do whatsapp?"],
    ["what is your phone number?", "how can I contact you?", "what's your whatsapp number?"], ["¿cuál es el teléfono?", "¿cómo los contacto?", "¿cuál es el número de whatsapp?"]],
  ["horário", /^horario$/, ["qual o horário de atendimento?", "que horas vocês abrem?", "funcionam no fim de semana?"],
    ["what are your opening hours?", "what time do you open?", "are you open on weekends?"], ["¿cuál es el horario de atención?", "¿a qué hora abren?", "¿abren los fines de semana?"]],
  ["vagas", /^(vagas|vagas_req)$/, ["vocês estão contratando?", "tem vaga de emprego?", "quero trabalhar na sekron"],
    ["are you hiring?", "do you have job openings?", "I want to work for you"], ["¿están contratando?", "¿tienen vacantes de empleo?", "quiero trabajar con ustedes"]],
  ["região", /^area$/, ["vocês atendem em são josé dos pinhais?", "atendem fora de curitiba?", "qual região vocês atendem?"],
    ["do you serve other cities?", "which areas do you cover?", "do you work outside curitiba?"], ["¿atienden otras ciudades?", "¿qué zonas cubren?", "¿trabajan fuera de curitiba?"]],
  ["emergência", /^(emergencia|medo)$/, ["socorro, estão invadindo minha casa", "está acontecendo um assalto agora", "emergência!"],
    ["help, someone is breaking into my house", "there is a robbery happening now", "emergency!"], ["¡ayuda, están entrando a mi casa!", "hay un robo ahora mismo", "¡emergencia!"]],
  ["anos de empresa", /^(sobre|site)$/, ["há quanto tempo a sekron existe?", "quantos anos tem a empresa?", "quando a sekron foi fundada?"],
    ["how long has sekron been in business?", "how old is the company?", "when was sekron founded?"], ["¿cuánto tiempo tiene sekron?", "¿cuántos años tiene la empresa?", "¿cuándo se fundó sekron?"]],
  ["orçamento", /^(fluxo:orcamento|preco)$/, ["quero um orçamento", "pode me mandar uma proposta?", "quero contratar vocês"],
    ["I want a quote", "can you send me a quote?", "I'd like to hire you"], ["quiero un presupuesto", "¿me pueden enviar una cotización?", "quiero contratarlos"]]
];

const LANGS = ["pt", "en", "es"];
let ok = 0, total = 0, falhas = [];
const porIdioma = { pt: [0, 0], en: [0, 0], es: [0, 0] };
CASOS.forEach(([nome, espera, ...frases]) => {
  frases.forEach((lista, li) => lista.forEach(f => {
    const lang = LANGS[li], r = novaConversa()(f);
    total++; porIdioma[lang][1]++;
    const assunto = espera.test(r.id);
    const idioma = lang === "pt" || !r.txt || IDIOMA[lang].test(r.txt);
    if (assunto && idioma) { ok++; porIdioma[lang][0]++; }
    else falhas.push("✗ [" + lang + "] " + nome + ": \"" + f + "\" → " + r.id + (assunto ? " (idioma errado: " + r.txt.slice(0, 80) + ")" : ""));
  }));
});
falhas.forEach(f => console.log(f));
console.log("\nPortuguês " + porIdioma.pt.join("/") + " · Inglês " + porIdioma.en.join("/") + " · Espanhol " + porIdioma.es.join("/"));
console.log(ok + "/" + total + " perguntas certas (" + CASOS.length + " assuntos × 3 jeitos × 3 idiomas)");
process.exit(ok === total ? 0 : 1);
