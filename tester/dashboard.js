// Crea la dashboard delle prove automatiche (pubblicata in https://elisaa88.github.io/fitmood-ai/prove/).
// Uso: node dashboard.js <risultati.json> <storia-precedente.json|-> <cartella-uscita> [commit] [link-esecuzione] [impatto.json]
// Nessuna dipendenza: legge i risultati di esegui-bdd.js e aggiunge questa esecuzione allo storico (ultimi 7 giorni).
"use strict";
const fs = require("fs");
const path = require("path");

const [risFile, storiaFile, outDir, commit = "", runUrl = "", impFile = ""] = process.argv.slice(2);
if (!risFile || !outDir) { console.error("Uso: node dashboard.js <risultati.json> <storia.json|-> <cartella-uscita> [commit] [link] [impatto.json]"); process.exit(2); }
let conf = { batterie: {} }, cat = { prove: {}, fumo: [], manuali: [] };
try { const c = require("./catalogo.js"); conf = c.conf; cat = c.catalogo(); } catch (e) { console.error("Catalogo non leggibile: " + e.message); }
let imp = { tutte: true, batterie: Object.keys(conf.batterie), motivi: [] };
try { if (impFile) imp = JSON.parse(fs.readFileSync(impFile, "utf8")); } catch (e) {}
const ris = JSON.parse(fs.readFileSync(risFile, "utf8"));
ris.manuali = ris.prove.filter(p => p.esito === "manuale").length;
ris.fallite = ris.prove.filter(p => p.esito === "fallita").length;
ris.superate = ris.prove.filter(p => p.esito === "superata").length;
ris.totale = ris.prove.length;
let storia = [];
try { if (storiaFile && storiaFile !== "-") storia = JSON.parse(fs.readFileSync(storiaFile, "utf8")); } catch (e) { storia = []; }
if (!Array.isArray(storia)) storia = [];

const auto = ris.prove.filter(p => p.esito !== "manuale");
const durata = auto.reduce((a, p) => a + (p.ms || 0), 0);
const requisiti = new Set(), reqKo = new Set(), reqMan = new Set();
ris.prove.forEach(p => (p.requisiti || []).forEach(r => {
  if (p.esito === "manuale") { reqMan.add(r); return; }
  requisiti.add(r); if (p.esito !== "superata") reqKo.add(r);
}));
// giro completo se hanno girato tutte le prove automatiche previste
const fatte = new Set(auto.map(p => p.id));
const previste = Object.keys(cat.prove).filter(id => !cat.manuali.includes(id));
if (previste.length && previste.every(id => fatte.has(id))) imp.tutte = true;
const voce = { data: ris.data, commit: commit.slice(0, 7), run: runUrl, totale: auto.length, superate: ris.superate, fallite: ris.fallite, ms: durata, completo: !!imp.tutte };
// esito per batteria
const perBatteria = {};
Object.keys(conf.batterie).forEach(b => {
  const prove = ris.prove.filter(p => (cat.prove[p.id] || []).includes(b));
  const vere = prove.filter(p => p.esito !== "manuale" && !cat.fumo.includes(p.id));
  perBatteria[b] = { nome: conf.batterie[b].nome, eseguita: vere.length > 0 || (imp.tutte && prove.length > 0),
    totale: prove.filter(p => p.esito !== "manuale").length, fallite: prove.filter(p => p.esito === "fallita").length, manuali: prove.filter(p => p.esito === "manuale").length };
});
ris.prove.forEach(p => { p.batterie = cat.prove[p.id] || []; p.fumo = cat.fumo.includes(p.id); });
// lo storico tiene solo le esecuzioni degli ultimi 7 giorni: le più vecchie si cancellano da sole
const SETTE_GIORNI = 7 * 24 * 3600 * 1000, adesso = Date.parse(ris.data) || Date.now();
storia = storia.filter(s => s && s.data !== voce.data && adesso - Date.parse(s.data) < SETTE_GIORNI).concat([voce]).slice(-200);

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "storia.json"), JSON.stringify(storia, null, 1));
fs.writeFileSync(path.join(outDir, "risultati.json"), JSON.stringify(ris, null, 1));

// distintivo (badge) come quelli di GitHub
const okTutto = ris.fallite === 0 && auto.length > 0;
const testoBadge = ris.superate + "/" + auto.length;
fs.writeFileSync(path.join(outDir, "badge.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="20" role="img" aria-label="prove: ${testoBadge}"><rect width="58" height="20" rx="3" fill="#181818"/><rect x="58" width="70" height="20" rx="3" fill="${okTutto ? "#5E7A55" : "#B3261E"}"/><rect x="55" width="6" height="20" fill="${okTutto ? "#5E7A55" : "#B3261E"}"/><g fill="#fff" font-family="Verdana,sans-serif" font-size="11"><text x="8" y="14">prove</text><text x="66" y="14">${okTutto ? "✓" : "✗"} ${testoBadge}</text></g></svg>`);

// riassunto per la pagina dell'esecuzione su GitHub
if (process.env.GITHUB_STEP_SUMMARY) {
  const righe = ris.prove.filter(p => p.esito === "fallita").map(p => `| ❌ ${p.id} | ${p.descrizione.replace(/\|/g, "/")} | ${(p.dettaglio || "").replace(/\|/g, "/").slice(0, 200)} |`);
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,
    `## ${okTutto ? "✅" : "❌"} Prove: ${ris.superate} superate su ${auto.length}` + (ris.manuali ? ` · ${ris.manuali} da fare a mano` : "") + "\n\n" +
    (imp.tutte ? "Giro **completo**: tutte le batterie.\n\n" : "Giro **parziale**: " + ((imp.batterie || []).map(b => conf.batterie[b] ? conf.batterie[b].nome : b).join(", ") || "solo prove fumo") + "\n\n" + (imp.motivi || []).map(m => "- " + m).join("\n") + "\n\n") +
    (righe.length ? "| Prova | Cosa controlla | Perché è fallita |\n|---|---|---|\n" + righe.join("\n") + "\n" : "Tutte le prove automatiche sono superate.\n") +
    "\nDashboard: https://elisaa88.github.io/fitmood-ai/prove/\n");
}

const dati = JSON.stringify({ ris, storia, requisiti: requisiti.size, reqKo: reqKo.size, reqMan: [...reqMan].filter(r => !requisiti.has(r)).length, durata, imp, perBatteria, auto: auto.length })
  .replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

const html = `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Prove automatiche · FitMood AI</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#F7F4EE">
<style>
@font-face{font-family:Fraunces;src:url(../fonts/fraunces-latin-500-normal.woff2) format("woff2");font-weight:500;font-display:swap}
@font-face{font-family:Manrope;src:url(../fonts/manrope-latin-400-normal.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:Manrope;src:url(../fonts/manrope-latin-700-normal.woff2) format("woff2");font-weight:700;font-display:swap}
:root{--ink:#181818;--paper:#F7F4EE;--sand:#D9C3A8;--sage:#A3AA97;--card:#fff;--muted:#6E6A63;--line:#E6DED2;--soft:#EFE9DF;--good:#5E7A55;--bad:#B3261E;--man:#9A7B4F}
*{box-sizing:border-box}
body{margin:0;font:400 15px/1.5 Manrope,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--ink);background:var(--paper)}
main{max-width:1100px;margin:0 auto;padding:20px 16px 60px;display:flex;flex-direction:column;gap:18px}
h1,h2{font-family:Fraunces,Georgia,serif;font-weight:500;margin:0;letter-spacing:-.01em}
h1{font-size:1.7rem}h2{font-size:1.15rem}
.eyebrow{font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.muted{color:var(--muted)}.small{font-size:.85rem}
a{color:var(--ink);font-weight:700}
.card{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:16px;box-shadow:0 8px 24px rgba(24,24,24,.06)}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
.tile{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px 16px}
.tile .lab{font-weight:700;font-size:.8rem;color:var(--muted)}
.tile .num{font-family:Fraunces,Georgia,serif;font-size:2.1rem;line-height:1.1;margin-top:4px}
.tile .sub{font-size:.8rem;color:var(--muted)}
.esito{white-space:nowrap;display:inline-flex;align-items:center;gap:6px;font-weight:700;padding:4px 12px;border-radius:999px;font-size:.85rem}
.esito.ok{background:#E4EBDF;color:#34502C}.esito.ko{background:#F6DEDB;color:#8C1D18}.esito.man{background:#F3E8DA;color:#6B5232}
.bar{display:flex;height:10px;border-radius:999px;overflow:hidden;background:var(--soft);gap:2px;margin-top:10px}
.bar i{display:block}
.legend{display:flex;gap:16px;flex-wrap:wrap;font-size:.85rem;font-weight:700;color:var(--muted)}
.legend span{display:inline-flex;align-items:center;gap:6px}
.sw{width:12px;height:12px;border-radius:3px;display:inline-block}
.chart{position:relative;margin-top:10px}
.chart svg{display:block;width:100%;height:auto;overflow:visible}
.tip{position:absolute;pointer-events:none;background:var(--ink);color:var(--paper);border-radius:10px;padding:8px 10px;font-size:.8rem;line-height:1.35;white-space:nowrap;transform:translate(-50%,-100%);display:none;z-index:2}
.filtri{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.chip{border:1px solid var(--line);background:#fff;border-radius:999px;padding:8px 14px;font:inherit;font-weight:700;cursor:pointer;min-height:40px;color:var(--ink)}
.chip[aria-pressed=true]{background:var(--ink);color:var(--paper);border-color:var(--ink)}
input[type=search],select{border:1px solid var(--line);border-radius:14px;padding:9px 12px;font:inherit;background:#fff;min-height:40px}
input[type=search]{flex:1;min-width:180px}
table{width:100%;border-collapse:collapse;font-size:.9rem}
th{text-align:left;font-size:.75rem;color:var(--muted);font-weight:700;padding:8px;border-bottom:1px solid var(--line);letter-spacing:.04em;text-transform:uppercase}
td{padding:9px 8px;border-bottom:1px solid var(--line);vertical-align:top}
td.id{font-weight:700;white-space:nowrap}
td.req{font-size:.78rem;color:var(--muted)}
td.ms{white-space:nowrap;color:var(--muted);text-align:right}
.det{display:block;margin-top:4px;color:#8C1D18;font-size:.8rem;overflow-wrap:anywhere}
.det.man{color:#6B5232}
.scroll{overflow-x:auto}
.batt{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}
.bt{border:1px solid var(--line);border-radius:16px;padding:10px 12px;display:flex;flex-direction:column;gap:4px;text-align:left;font:inherit;background:#fff;cursor:pointer;color:var(--ink)}
.bt b{font-family:Fraunces,Georgia,serif;font-weight:500;font-size:1.05rem}
.bt.salt{background:var(--soft);color:var(--muted);border-style:dashed}
.bt.rossa{border-color:var(--bad)}
.bt[aria-pressed=true]{border-color:var(--ink);box-shadow:0 0 0 2px var(--ink) inset}
.bw.open{grid-column:1/-1}
.bw .bt{width:100%}
.bt .apri{font-size:.78rem;font-weight:700}
.blist{list-style:none;margin:8px 0 0;padding:0;border:1px solid var(--line);border-radius:16px;overflow:hidden}
.blist li{display:flex;gap:10px;padding:10px 12px;border-top:1px solid var(--line);align-items:flex-start}
.blist li:first-child{border-top:0}
.blist .bid{font-weight:700;white-space:nowrap;min-width:3.2em}
.gk{margin-top:6px}
.gk summary{font-size:.8rem}
.gk ol{list-style:none;margin:6px 0 0;padding:8px 10px;background:var(--soft);border-radius:10px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.78rem;line-height:1.5;overflow-wrap:anywhere}
.gk li{padding:0;border:0;display:block}
.gk .kw{font-weight:700;color:#4E5A45}
.gk .kw.and{padding-left:1.2em}
details summary{cursor:pointer;font-weight:700}
@media (max-width:640px){td.req,th.req,td.ms,th.ms{display:none}}
</style></head>
<body><main>
<header style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:flex-end">
  <div><div class="eyebrow">FitMood AI · prove di Elisa</div><h1>Prove automatiche</h1></div>
  <div id="stato"></div>
</header>
<p class="muted small" id="quando" style="margin:-8px 0 0"></p>
<section class="tiles" id="tiles" aria-label="Numeri principali"></section>
<section class="card"><h2>Batterie</h2>
  <p class="muted small" id="giro" style="margin:6px 0 10px"></p>
  <div class="batt" id="batt"></div>
  <details style="margin-top:10px"><summary>Perché sono state scelte queste batterie</summary><ul id="motivi" class="small"></ul></details>
</section>
<section class="card"><h2>Andamento degli ultimi 7 giorni</h2>
  <div class="legend" style="margin-top:8px"><span><i class="sw" style="background:var(--good)"></i>Superate</span><span><i class="sw" style="background:var(--bad)"></i>Fallite</span></div>
  <div class="chart" id="chart"><div class="tip" id="tip"></div></div>
  <details style="margin-top:10px"><summary>Vedi come tabella</summary><div class="scroll"><table id="tstoria"></table></div></details>
</section>
<section class="card" style="display:flex;flex-direction:column;gap:12px"><h2>Tutte le prove</h2>
  <div class="filtri" role="group" aria-label="Filtra le prove">
    <button class="chip" data-f="" aria-pressed="true">Tutte</button>
    <button class="chip" data-f="fallita" aria-pressed="false">❌ Fallite</button>
    <button class="chip" data-f="superata" aria-pressed="false">✅ Superate</button>
    <button class="chip" data-f="manuale" aria-pressed="false">✋ Manuali</button>
    <select id="sbatt" aria-label="Batteria"><option value="">Tutte le batterie</option></select>
    <input type="search" id="cerca" placeholder="Cerca per numero, descrizione o requisito (es. AC-07)…" aria-label="Cerca tra le prove">
  </div>
  <p class="muted small" id="conteggio" style="margin:0"></p>
  <div class="scroll"><table><thead><tr><th>Esito</th><th>Prova</th><th>Cosa controlla</th><th class="req">Requisiti</th><th class="ms">Durata</th></tr></thead><tbody id="righe"></tbody></table></div>
</section>
<p class="muted small">Le prove girano da sole su GitHub a ogni modifica del sito e ogni notte, in un browser Chromium grande come un telefono (390 × 844).
Il meteo è finto (Open-Meteo non viene mai chiamato) e i dati stanno in un telefono di prova pulito: nessun dato vero.
Le prove "manuali" non girano in automatico: servono foto o video veri e si fanno a mano.</p>
</main>
<script>
var D = ${dati};
var R = D.ris, S = D.storia;
var ESITI = { superata: ["ok", "✅ OK"], fallita: ["ko", "❌ No"], manuale: ["man", "✋ A mano"] };
function el(t, a, c) { var e = document.createElement(t); for (var k in a || {}) e.setAttribute(k, a[k]); [].concat(c == null ? [] : c).forEach(function (x) { e.append(x && x.nodeType ? x : String(x)); }); return e; }
function quando(d) { try { return new Date(d).toLocaleString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (e) { return d; } }
function sec(ms) { return ms >= 60000 ? Math.round(ms / 60000) + " min" : (ms / 1000).toFixed(1).replace(".", ",") + " s"; }
var tutte = R.fallite === 0 && D.auto > 0;
document.getElementById("stato").append(el("span", { class: "esito " + (tutte ? "ok" : "ko") }, tutte ? "✅ Tutte superate" : D.auto ? "❌ " + R.fallite + (R.fallite === 1 ? " prova fallita" : " prove fallite") : "❌ Nessuna prova eseguita"));
var ult = S[S.length - 1] || {};
var q = document.getElementById("quando");
q.append("Ultima esecuzione: " + quando(R.data) + (ult.commit ? " · versione " + ult.commit + " " : " "));
if (ult.run) q.append(el("a", { href: ult.run }, "dettagli su GitHub"));
var pct = D.auto ? Math.round(R.superate / D.auto * 100) : 0;
var prima = S.length > 1 ? S[S.length - 2] : null;
var tiles = [
  ["Scenari automatici", D.auto, prima ? (D.auto - prima.totale >= 0 ? "+" : "") + (D.auto - prima.totale) + " rispetto alla volta prima" : "prima esecuzione"],
  ["✅ Superate", R.superate, pct + "% delle automatiche"],
  ["❌ Fallite", R.fallite, R.fallite ? "da guardare" : "nessuna"],
  ["✋ Manuali", R.manuali, "da fare a mano"],
  ["Requisiti coperti", D.requisiti, (D.reqKo ? D.reqKo + " con prove fallite" : "tutti con prove superate") + (D.reqMan ? " · " + D.reqMan + " solo a mano" : "")],
  ["Durata", sec(D.durata), "tempo di tutte le prove"]
];
var T = document.getElementById("tiles");
tiles.forEach(function (t, i) {
  var box = el("div", { class: "tile" }, [el("div", { class: "lab" }, t[0]), el("div", { class: "num" }, t[1]), el("div", { class: "sub" }, t[2])]);
  if (i === 1) { var b = el("div", { class: "bar", role: "img", "aria-label": pct + "% superate" }); b.append(el("i", { style: "width:" + pct + "%;background:var(--good)" }), el("i", { style: "flex:1;background:" + (R.fallite ? "var(--bad)" : "var(--soft)") })); box.append(b); }
  T.append(box);
});
// scenario Gherkin di una prova (Cucumber)
function gherkin(p, aperto) {
  if (!p.gherkin || !p.gherkin.length) return null;
  var ol = el("ol");
  p.gherkin.forEach(function (r) { var k = r.split(" ")[0]; ol.append(el("li", null, [el("span", { class: "kw" + (/^(And|But)$/.test(k) ? " and" : "") }, k), " " + r.slice(k.length + 1)])); });
  var d = el("details", { class: "gk" }, [el("summary", null, "🥒 Scenario Gherkin" + (p.feature ? " · " + p.feature : "")), ol]);
  if (aperto) d.open = true;
  return d;
}
function riga(p) {
  var e = ESITI[p.esito] || ESITI.fallita, d = el("div", null, p.descrizione);
  if (p.esito !== "superata" && p.dettaglio) d.append(el("span", { class: "det" + (p.esito === "manuale" ? " man" : "") }, "→ " + p.dettaglio));
  var g = gherkin(p, p.esito === "fallita"); if (g) d.append(g);
  return el("li", null, [el("span", null, e[1].split(" ")[0]), el("span", { class: "bid" }, p.id), d]);
}
var ORD = { fallita: 0, manuale: 2, superata: 1 };
function ordina(a, b) { return ORD[a.esito] - ORD[b.esito] || (+a.id.slice(1) - +b.id.slice(1)); }
// batterie
(function () {
  var I = D.imp || {}, PB = D.perBatteria || {};
  document.getElementById("giro").textContent = I.tutte ? "Giro completo: sono girate tutte le batterie." : "Giro parziale: sono girate solo le batterie toccate dalla modifica, più le prove fumo (sempre).";
  var box = document.getElementById("batt"), sel = document.getElementById("sbatt");
  Object.keys(PB).forEach(function (k) {
    var b = PB[k];
    var stato = !b.eseguita ? "⏭️ non toccata, saltata" : b.fallite ? "❌ " + b.fallite + " fallite su " + b.totale : "✅ " + b.totale + " superate";
    if (b.manuali) stato += " · ✋ " + b.manuali + " a mano";
    var bt = el("button", { class: "bt" + (b.eseguita ? "" : " salt") + (b.fallite ? " rossa" : ""), type: "button", "aria-expanded": "false", "aria-pressed": "false", "data-b": k }, [el("b", null, b.nome), el("span", { class: "small" }, stato), el("span", { class: "apri" }, "▾ Mostra le prove")]);
    var wrap = el("div", { class: "bw" }, bt);
    bt.addEventListener("click", function () {
      var aperta = wrap.classList.contains("open");
      box.querySelectorAll(".bw.open").forEach(function (w) { w.classList.remove("open"); var x = w.querySelector(".blist"); if (x) x.remove(); w.querySelector(".bt").setAttribute("aria-expanded", "false"); w.querySelector(".apri").textContent = "▾ Mostra le prove"; });
      if (aperta) return;
      var lista = el("ul", { class: "blist" });
      R.prove.filter(function (p) { return (p.batterie || []).indexOf(k) >= 0; }).sort(ordina).forEach(function (p) { lista.append(riga(p)); });
      if (!lista.children.length) lista.append(el("li", null, b.eseguita ? "Nessuna prova." : "Saltata in questo giro: nessuna prova eseguita."));
      wrap.classList.add("open"); wrap.append(lista);
      bt.setAttribute("aria-expanded", "true"); wrap.querySelector(".apri").textContent = "▴ Chiudi";
    });
    box.append(wrap);
    sel.append(el("option", { value: k }, b.nome));
  });
  var ul = document.getElementById("motivi");
  (I.motivi && I.motivi.length ? I.motivi : [I.tutte ? "giro completo (di notte, lanciato a mano o per una modifica comune a tutto)" : "nessun motivo registrato"]).forEach(function (m) { ul.append(el("li", null, m)); });
  sel.addEventListener("change", function () { document.querySelectorAll(".bt").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.b === sel.value ? "true" : "false"); }); disegna(); });
})();
// grafico: barre impilate per esecuzione (superate in basso, fallite sopra)
(function () {
  var box = document.getElementById("chart"), tip = document.getElementById("tip");
  var W = Math.max(320, Math.round(box.clientWidth || 760)), dati = S.slice(W < 600 ? -12 : -30), H = W < 600 ? 200 : 220, L = 34, B = 26, top = 10;
  var max = Math.max.apply(null, dati.map(function (s) { return s.totale; }).concat([1]));
  var passo = max <= 10 ? 2 : max <= 50 ? 10 : max <= 200 ? 25 : 50; max = Math.ceil(max / passo) * passo;
  var ns = "http://www.w3.org/2000/svg";
  function s(t, a) { var e = document.createElementNS(ns, t); for (var k in a) e.setAttribute(k, a[k]); return e; }
  var svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Prove superate e fallite nelle ultime " + dati.length + " esecuzioni" });
  var y = function (v) { return top + (H - top - B) * (1 - v / max); };
  for (var v = 0; v <= max; v += passo) {
    svg.append(s("line", { x1: L, x2: W, y1: y(v), y2: y(v), stroke: v ? "#EFE9DF" : "#D9C3A8", "stroke-width": 1 }));
    var tx = s("text", { x: L - 6, y: y(v) + 4, "text-anchor": "end", "font-size": 11, fill: "#6E6A63" }); tx.textContent = v; svg.append(tx);
  }
  var slot = (W - L) / Math.max(dati.length, 8), bw = Math.min(28, slot * 0.6);
  dati.forEach(function (d, i) {
    var cx = L + slot * i + slot / 2, x = cx - bw / 2, yOk = y(d.superate), yTot = y(d.totale), base = y(0), g = s("g", {});
    if (d.superate) g.append(s("path", { d: barra(x, yOk, bw, base - yOk, d.fallite ? 0 : 4), fill: "#5E7A55" }));
    if (d.fallite) g.append(s("path", { d: barra(x, yTot, bw, Math.max(yOk - yTot - 2, 2), 4), fill: "#B3261E" }));
    var hit = s("rect", { x: cx - slot / 2, y: top, width: slot, height: H - top - B, fill: "transparent", tabindex: 0, "aria-label": quando(d.data) + ": " + d.superate + " superate, " + d.fallite + " fallite" });
    function mostra() { tip.style.display = "block"; tip.innerHTML = ""; tip.append(el("b", null, quando(d.data) + (d.completo === false ? " · parziale" : "")), el("br"), "✅ " + d.superate + " superate", el("br"), "❌ " + d.fallite + " fallite" + (d.commit ? " · " + d.commit : "")); var r = box.getBoundingClientRect(), k = r.width / W; tip.style.left = Math.min(Math.max(cx * k, 70), r.width - 70) + "px"; tip.style.top = (yTot * k - 6) + "px"; }
    hit.addEventListener("mouseenter", mostra); hit.addEventListener("focus", mostra);
    hit.addEventListener("mouseleave", function () { tip.style.display = "none"; }); hit.addEventListener("blur", function () { tip.style.display = "none"; });
    if (i === dati.length - 1 || i === 0) { var lb = s("text", { x: cx, y: H - 8, "text-anchor": "middle", "font-size": 11, fill: "#6E6A63" }); lb.textContent = i === dati.length - 1 ? "ultima" : quando(d.data).split(",")[0]; svg.append(lb); }
    g.append(hit); svg.append(g);
  });
  function barra(x, y0, w, h, r) { r = Math.min(r, h, w / 2); return "M" + x + "," + (y0 + h) + "V" + (y0 + r) + "Q" + x + "," + y0 + " " + (x + r) + "," + y0 + "H" + (x + w - r) + "Q" + (x + w) + "," + y0 + " " + (x + w) + "," + (y0 + r) + "V" + (y0 + h) + "Z"; }
  box.insertBefore(svg, tip);
  var ts = document.getElementById("tstoria");
  ts.append(el("tr", null, ["Quando", "Versione", "Giro", "Superate", "Fallite", "Totale"].map(function (h) { return el("th", null, h); })));
  S.slice().reverse().forEach(function (d) { ts.append(el("tr", null, [quando(d.data), d.commit || "-", d.completo === false ? "parziale" : "completo", d.superate, d.fallite, d.totale].map(function (v) { return el("td", null, v); }))); });
})();
// tabella delle prove con filtri
var filtro = "", cerca = document.getElementById("cerca"), righe = document.getElementById("righe"), cont = document.getElementById("conteggio");
function disegna() {
  var t = cerca.value.trim().toLowerCase(), sb = document.getElementById("sbatt").value;
  var vis = R.prove.filter(function (p) {
    if (filtro && p.esito !== filtro) return false;
    if (sb && (p.batterie || []).indexOf(sb) < 0) return false;
    return !t || (p.id + " " + p.descrizione + " " + (p.requisiti || []).join(" ")).toLowerCase().indexOf(t) >= 0;
  }).sort(ordina);
  righe.innerHTML = "";
  vis.forEach(function (p) {
    var e = ESITI[p.esito] || ESITI.fallita, desc = el("td", null, p.descrizione);
    if (p.esito !== "superata" && p.dettaglio) desc.append(el("span", { class: "det" + (p.esito === "manuale" ? " man" : "") }, "→ " + p.dettaglio));
    var g = gherkin(p, false); if (g) desc.append(g);
    var tagId = [p.id]; if (p.fumo) tagId.push(el("br"), el("span", { class: "small muted", title: "prova fumo: gira sempre" }, "💨 fumo"));
    righe.append(el("tr", null, [el("td", null, el("span", { class: "esito " + e[0] }, e[1])), el("td", { class: "id" }, tagId), desc, el("td", { class: "req" }, (p.requisiti || []).join(", ")), el("td", { class: "ms" }, p.esito === "manuale" ? "–" : sec(p.ms || 0))]));
  });
  cont.textContent = vis.length + (vis.length === 1 ? " scenario" : " scenari");
}
document.querySelectorAll(".chip").forEach(function (b) { b.addEventListener("click", function () { filtro = b.dataset.f; document.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); }); disegna(); }); });
cerca.addEventListener("input", disegna);
if (R.fallite) document.querySelector('.chip[data-f="fallita"]').click(); else disegna();
</script></body></html>`;
fs.writeFileSync(path.join(outDir, "index.html"), html);
console.log("Dashboard creata in " + outDir + " · " + ris.superate + "/" + auto.length + " superate, " + ris.fallite + " fallite, " + ris.manuali + " manuali");
