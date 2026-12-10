/* Teste do Maurício (assistente do site): cada pergunta deve cair na resposta certa.
   Rodar: node testes/mauricio.test.js   (sem instalar nada) */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const codigo = fs.readFileSync(path.join(__dirname, "../js/atendimento.js"), "utf8");
const doc = { addEventListener() {}, querySelector() { return null; }, createElement() { return {}; } };
const ctx = { document: doc, window: {}, sessionStorage: { getItem() {}, setItem() {} }, location: {}, setTimeout, Promise };
ctx.window = ctx; vm.createContext(ctx); vm.runInContext(codigo, ctx);
const buscar = ctx.SekronBot.buscar;

const CASOS = require("./mauricio.casos.json");
let falhas = 0;
for (const [pergunta, esperado] of CASOS) {
  const r = buscar(pergunta), id = r ? r.id : null;
  if (id !== esperado) { falhas++; console.log("✗ \"" + pergunta + "\" → " + id + " (esperado: " + esperado + ")"); }
}
console.log((CASOS.length - falhas) + "/" + CASOS.length + " perguntas certas");
process.exit(falhas ? 1 : 0);
