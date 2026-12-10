#!/usr/bin/env node
/* =====================================================================
   AGENTE TREINADOR DO MAURÍCIO
   Percorre o site inteiro, lê o conteúdo de cada página e gera a base de
   conhecimento que o Maurício usa para responder (js/mauricio-base.js).
   Tudo local: sem internet, sem API, sem instalar nada (só Node).

   Como usar (na pasta do site):
     node ferramentas/treinar-mauricio.js                 -> lê as páginas desta pasta
     node ferramentas/treinar-mauricio.js --url https://gruposekron.com.br
                                                          -> percorre o site publicado, seguindo os links

   Rode de novo sempre que mudar textos do site: o Maurício "aprende" na hora.
   ===================================================================== */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");

const RAIZ = path.resolve(__dirname, "..");
const SAIDA = path.join(RAIZ, "js", "mauricio-base.js");
const IGNORAR = /^(404|admin)\b/i;

/* ---------- leitura de HTML (sem bibliotecas) ---------- */
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", middot: "·", ndash: "–", mdash: "—", hellip: "…", ordm: "º", ordf: "ª", copy: "©" };
function entidades(s) {
  return s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") { const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return isFinite(n) ? String.fromCodePoint(n) : m; }
    return ENT[e.toLowerCase()] != null ? ENT[e.toLowerCase()] : m;
  });
}
function textoDe(html) {
  return entidades(html
    .replace(/<(strong|span|b)[^>]*data-count="([^"]+)"[^>]*>[^<]*<\/\1>/gi, " $2 ") // contadores animados (0 -> número real)
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|li|h[1-6]|div|article|figcaption|blockquote|dd|dt|td|th|label|summary|button|a)>/gi, "\n")
    .replace(/<[^>]+>/g, " "))
    .split("\n").map(l => l.replace(/\s+/g, " ").trim()).filter(Boolean);
}
function limpar(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|svg|noscript|template|canvas|iframe|form)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<(header|nav)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+(aria-hidden="true"|hidden)[^>]*>[^<]*<\/[^>]+>/gi, " ");
}
function titulo(html) {
  const m = html.match(/<title>([\s\S]*?)<\/title>/i);
  return m ? entidades(m[1]).replace(/\s+/g, " ").split(/\s[|–-]\s/)[0].trim() : "";
}
function descricao(html) {
  const m = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  return m ? entidades(m[1]).trim() : "";
}
// Linhas que não dizem nada sozinhas (botões, contadores de slide, setas...)
const LIXO = /^(orçamento|solicitar orçamento|ver os serviços|saiba mais|role para ver o próximo|fale com a gente|enviar|voltar|abrir|fechar|menu|×|\d+\s*(de|\/)\s*\d+.*|\d{1,2}|[←→↓↑·•\-–]+)$/i;

function trechosDaPagina(html, url) {
  const pag = titulo(html) || url;
  const out = [];
  const corpo = limpar((html.match(/<main\b[\s\S]*<\/main>/i) || [html])[0]);
  // cada <section> vira um bloco; dentro dele, cada <h3> vira um sub-trecho quando o bloco é grande
  const secoes = corpo.split(/<section\b/i).slice(1).map(s => "<section" + s);
  (secoes.length ? secoes : [corpo]).forEach(sec => {
    const h = sec.match(/<h[12]\b[^>]*>([\s\S]*?)<\/h[12]>/i);
    const tSec = h ? textoDe(h[1]).join(" ") : pag;
    const partes = sec.split(/(?=<h3\b)/i);
    const linhasSec = textoDe(sec).filter(l => !LIXO.test(l));
    if (linhasSec.join(" ").length <= 700 || partes.length < 3) return juntar(out, pag, url, tSec, linhasSec);
    juntar(out, pag, url, tSec, textoDe(partes[0]).filter(l => !LIXO.test(l)));
    partes.slice(1).forEach(p => {
      const h3 = p.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i);
      const t3 = h3 ? textoDe(h3[1]).join(" ") : "";
      juntar(out, pag, url, t3 ? tSec + " · " + t3 : tSec, textoDe(p).filter(l => !LIXO.test(l)));
    });
  });
  const d = descricao(html);
  if (d) out.unshift({ p: pag, u: url, t: pag, x: d });
  return out;
}
function juntar(out, pag, url, t, linhas) {
  const vistos = new Set(), boas = [];
  linhas.forEach(l => { const k = l.toLowerCase(); if (!vistos.has(k) && l.length > 2) { vistos.add(k); boas.push(l); } });
  let x = boas.join(". ").replace(/([.!?:])\.\s/g, "$1 ").replace(/\s+\./g, ".").trim();
  if (x.length < 25) return;
  // trechos muito grandes são divididos em pedaços de ~600 caracteres (por frase)
  while (x.length > 900) {
    let corte = x.lastIndexOf(". ", 600); if (corte < 200) corte = 600;
    out.push({ p: pag, u: url, t, x: x.slice(0, corte + 1).trim() }); x = x.slice(corte + 1).trim();
  }
  out.push({ p: pag, u: url, t, x });
}

/* ---------- 1) Ler as páginas: da pasta ou do site publicado ---------- */
function urlLimpa(arquivo) {
  const rel = arquivo.replace(/\\/g, "/").replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "");
  return "/" + rel;
}
function paginasLocais() {
  const lista = [];
  fs.readdirSync(RAIZ).filter(f => f.endsWith(".html") && !IGNORAR.test(f)).forEach(f => lista.push(f));
  const func = path.join(RAIZ, "funcionarios", "index.html");
  if (fs.existsSync(func)) lista.push("funcionarios/index.html");
  return lista.map(f => ({ url: urlLimpa(f), html: fs.readFileSync(path.join(RAIZ, f), "utf8") }));
}
async function paginasOnline(inicio) {
  const base = new URL(inicio), fila = [base.href], vistas = new Set(), lista = [];
  while (fila.length && lista.length < 80) {
    const u = new URL(fila.shift()); u.hash = ""; u.search = "";
    const chave = u.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
    if (vistas.has(chave) || u.host !== base.host || IGNORAR.test(path.basename(chave)) || /\/(api|admin|privado)/.test(chave)) continue;
    vistas.add(chave);
    try {
      const r = await fetch(u.href, { redirect: "follow" });
      if (!r.ok || !/text\/html/.test(r.headers.get("content-type") || "")) continue;
      const html = await r.text();
      lista.push({ url: chave, html });
      console.log("  lido: " + chave);
      (html.match(/href="([^"#]+)"/g) || []).forEach(m => {
        const h = m.slice(6, -1);
        if (/^(mailto|tel|javascript|https?:\/\/(?!$))/.test(h) && !h.startsWith(base.origin)) return;
        if (/\.(png|jpe?g|webp|svg|ico|css|js|pdf|zip)$/i.test(h)) return;
        try { fila.push(new URL(entidades(h), u).href); } catch (e) {}
      });
    } catch (e) { console.log("  falhou: " + u.href + " (" + e.message + ")"); }
  }
  return lista;
}

/* ---------- 2) Montar a base, testar e salvar ---------- */
(async function () {
  const i = process.argv.indexOf("--url");
  console.log("Agente treinador do Maurício\n");
  const paginas = i > 0 ? await paginasOnline(process.argv[i + 1]) : paginasLocais();
  let trechos = [];
  paginas.forEach(pg => {
    const t = trechosDaPagina(pg.html, pg.url);
    console.log("  " + pg.url.padEnd(22) + t.length + " trechos");
    trechos = trechos.concat(t);
  });
  // tira trechos repetidos entre páginas (ex.: bloco de contato que aparece em todas)
  const vistos = new Set();
  trechos = trechos.filter(t => { const k = t.x.toLowerCase().slice(0, 160); if (vistos.has(k)) return false; vistos.add(k); return true; });

  const base = { gerado: new Date().toISOString(), paginas: paginas.length, trechos };
  const js = "/* Base de conhecimento do Maurício. GERADA AUTOMATICAMENTE por ferramentas/treinar-mauricio.js:\n" +
    "   não edite à mão, rode o treinador de novo. */\nwindow.MauricioBase = " + JSON.stringify(base, null, 0).replace(/\},\{/g, "},\n{") + ";\n";
  fs.writeFileSync(SAIDA, js);
  console.log("\n" + trechos.length + " trechos de " + paginas.length + " páginas salvos em js/mauricio-base.js (" + Math.round(js.length / 1024) + " KB)");

  // Autoteste: o cérebro carrega a base e precisa achar cada trecho pelo próprio título
  try {
    const ctx = { window: {}, console, localStorage: null, sessionStorage: null };
    ctx.window = ctx; vm.createContext(ctx);
    vm.runInContext(js, ctx);
    vm.runInContext(fs.readFileSync(path.join(RAIZ, "js", "mauricio-cerebro.js"), "utf8"), ctx);
    let ok = 0, total = 0;
    trechos.forEach(t => {
      if (t.t.length < 8) return; total++;
      const r = ctx.MauricioCerebro.procurarNoSite(t.t + " " + t.x.split(". ")[0]);
      if (r && r.some(a => a.u === t.u)) ok++;
    });
    console.log("Autoteste: " + ok + "/" + total + " trechos encontrados pela busca");
  } catch (e) { console.log("Autoteste pulado: " + e.message); }
})();
