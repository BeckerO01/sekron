/* Teste das conversas do Maurício (cérebro + base do site + roteiro).
   Cada conversa roda do zero; cada fala tem o que a resposta precisa conter.
   Rodar: node testes/mauricio-conversas.test.js   (sem instalar nada) */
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
    if (!r) { const it = ctx.SekronBot.buscar(texto); return "[roteiro:" + (it ? it.id : "nao_sei") + "]"; }
    if (r.fluxo) return "[fluxo:" + r.fluxo + "]";
    return (r.msgs || []).join(" ") + " " + (r.botoes || []).join(" ");
  };
}

// [fala, o que precisa aparecer (regex)]
const CONVERSAS = [
  [["oi", /Tudo bem/],
   ["e se eu quiser te dar um apelido fofo? como posso te chamar?", /Maumau/],
   ["maumau", /Maumau\? Que fofo/],
   ["Pedro", /Prazer, Pedro/],
   ["como eu te chamo mesmo?", /Maumau/],
   ["qual é meu nome?", /Pedro/]],
  [["posso te chamar de Maumau?", /Maumau\? Que fofo/], ["me chamo Ana", /Ana/]],
  [["vou te chamar de mauzinho", /Mauzinho/], ["obrigado mauzinho", /Imagina/]],
  [["oi maumau", /Maumau\? Já gostei/]],
  [["vou te chamar de idiota", /deixar passar/]],
  [["meu nome é joão e sou síndico", /João/]],
  [["quanto custa portaria remota?", /proposta sob medida/], ["sim", /\[fluxo:orcamento\]/]],
  [["como funciona o reconhecimento facial", /reconhecimento do rosto/], ["e quanto custa?", /Sobre a identificação facial/]],
  [["beleza, quero um orçamento", /\[fluxo:orcamento\]/]],
  [["preciso de segurança pro meu prédio, o que vocês indicam?", /Condomínio/], ["sim", /\[fluxo:orcamento\]/]],
  [["quantos clientes vocês têm?", /1589/], ["quantos colaboradores?", /370/], ["quantos postos vocês atendem?", /240/]],
  [["como funciona a ouvidoria?", /Ouvidoria/], ["quero mandar um elogio pra um porteiro", /Ouvidoria/]],
  [["como funciona o natal sekron?", /Natal/], ["quais os valores da empresa", /valores incluem/]],
  [["qual o whatsapp do rh?", /98616-6693/], ["qual o salário de porteiro?", /RH passa salário/], ["vocês contratam vigilante sem experiência?", /requisitos/]],
  [["vocês trabalham com escolta armada?", /vigilância armada/]],
  [["quantos anos você tem?", /novinho/], ["onde você mora?", /Curitiba/], ["você dorme?", /plantão/], ["qual seu time?", /neutro/],
   ["você é o chatgpt?", /Não sou o ChatGPT/], ["quanto é 12 x 7?", /84/], ["me conta uma piada", /\?/], ["outra piada", /./],
   ["me conta uma curiosidade", /Sabia|dica|Curiosidade/], ["kkkkk", /😄/], ["vc é mt engraçado", /obrigado|valeu|sem graça/i], ["tchau", /Até|Tchau/]],
  [["estou triste", /188/], ["ouvi um barulho estranho lá fora", /190/]],
  [["que horas são?", /Agora são/], ["que dia é hoje?", /Hoje é/], ["vai chover hoje?", /previsão/]],
  [["o que significa sekron?", /ainda não aprendi/], ["qual o cnpj?", /equipe passa/], ["quem é o dono da sekron?", /familiar/]],
  [["qual a capital da frança?", /devendo|não entendo|foge/]],
  [["vou te chamar de quanto custa", /./], ["oi", /./]],
  [["vocês usam cookies?", /cookies/], ["o site é seguro?", /HTTPS/], ["eu trabalho na sekron e esqueci minha senha", /Esqueci/]]
];

let ok = 0, total = 0;
CONVERSAS.forEach(conv => {
  const falar = novaConversa();
  conv.forEach(([fala, espera]) => {
    total++;
    const r = falar(fala);
    if (espera.test(r)) ok++; else console.log("✗ \"" + fala + "\"\n   → " + r.slice(0, 200) + "\n   (esperado: " + espera + ")");
  });
});
console.log(ok + "/" + total + " falas certas");
process.exit(ok === total ? 0 : 1);
