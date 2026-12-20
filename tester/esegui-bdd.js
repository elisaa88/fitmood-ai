// Fa girare le prove BDD (Cucumber + Playwright, file features/*.feature) e scrive i risultati in risultati.json
// (letti dalla dashboard). Le prove @manuale non girano: compaiono nei risultati come "manuale".
//
// Uso (dalla cartella tester/):
//   node esegui-bdd.js                       tutte le prove
//   node esegui-bdd.js --batteria armadio    solo una batteria
//   node esegui-bdd.js --tag @fumo           solo le prove con un tag (si possono usare espressioni: "@AC-05.5 or @B01")
//   node esegui-bdd.js B18,B24               solo alcune prove (non scrive risultati.json)
//   node esegui-bdd.js --vedi                apre il browser con la finestra e rallenta le azioni (si combina con gli altri)
// In CI la variabile PROVE (scelta da impatto.js) dice quali prove far girare.
"use strict";
const fs = require("fs");
const path = require("path");
const { scenari, conf } = require("./catalogo.js");

const RISULTATI = path.join(__dirname, "risultati.json");
const REPORT = path.join(__dirname, "cucumber.json");

const args = process.argv.slice(2);
if (args.includes("--vedi")) process.env.VEDI = "1";
const valore = nome => { const i = args.indexOf(nome); return i >= 0 ? args[i + 1] : null; };
const TAG = valore("--tag"), BATTERIA = valore("--batteria");
const libere = args.filter((a, i) => !a.startsWith("--") && !["--tag", "--batteria"].includes(args[i - 1]));
const SOLO = libere[0] ? libere[0].split(",").filter(Boolean) : null;
const SCELTE = !SOLO && process.env.PROVE ? process.env.PROVE.split(",").filter(Boolean) : null;
if (BATTERIA && !conf.batterie[BATTERIA]) { console.error("Batteria sconosciuta: " + BATTERIA + " (valide: " + Object.keys(conf.batterie).join(", ") + ")"); process.exit(2); }

const tutti = scenari();
const presenti = new Set(tutti.map(s => s.id));

// dal report JSON di Cucumber al formato di risultati.json
function leggiReport() {
  if (!fs.existsSync(REPORT)) return [];
  const out = [];
  for (const feature of JSON.parse(fs.readFileSync(REPORT, "utf8"))) for (const sc of feature.elements || []) {
    if (sc.type !== "scenario") continue;
    const tag = (sc.tags || []).map(t => t.name);
    const id = (tag.find(t => /^@B\d+$/.test(t)) || "@?").slice(1);
    const passi = (sc.steps || []).filter(s => !s.hidden);
    const tutti = sc.steps || [];
    const ko = tutti.find(s => s.result && s.result.status !== "passed");
    const errore = ko ? (ko.result.error_message || ko.result.status).split("\n").find(r => r.trim()) || ko.result.status : "";
    const dove = ko ? (ko.hidden ? "Dopo lo scenario" : ((ko.keyword || "").trim() + " " + (ko.name || ""))) : "";
    out.push({
      id, descrizione: sc.name, requisiti: tag.filter(t => /^@AC-/.test(t)).map(t => t.slice(1)),
      esito: ko ? "fallita" : "superata",
      dettaglio: ko ? (dove + " → " + errore).trim().slice(0, 700) : "",
      ms: Math.round(tutti.reduce((a, s) => a + ((s.result && s.result.duration) || 0), 0) / 1e6),
      tipo: "bdd", feature: path.basename(feature.uri || ""),
      gherkin: passi.filter(s => /^(Given|When|Then|And|But)$/.test((s.keyword || "").trim())).map(s => s.keyword.trim() + " " + s.name)
    });
  }
  return out;
}
// le prove @manuale: nei risultati con esito "manuale" (le fa la tester a mano)
function manuali(filtro) {
  const kw = ["Given", "When", "Then"];
  return tutti.filter(s => s.manuale && filtro(s)).map(s => ({
    id: s.id, descrizione: s.nome, requisiti: s.requisiti, esito: "manuale", dettaglio: "Da provare a mano (vedi il commento nel file " + s.feature + ")",
    ms: 0, tipo: "bdd", feature: s.feature, gherkin: s.gherkin.map((t, i) => (i < kw.length ? kw[i] : "And") + " " + t)
  }));
}
function scrivi(prove) {
  const r = { data: new Date().toISOString(), totale: prove.length, superate: prove.filter(p => p.esito === "superata").length,
    fallite: prove.filter(p => p.esito === "fallita").length, manuali: prove.filter(p => p.esito === "manuale").length, prove };
  fs.writeFileSync(RISULTATI, JSON.stringify(r, null, 2));
}

(async () => {
  const lista = SOLO || SCELTE;
  const espr = [];
  if (lista) {
    const qui = lista.filter(id => presenti.has(id));
    if (!qui.length) { console.log("Prove BDD: nessuna da far girare per questa modifica."); if (!SOLO) scrivi([]); return; }
    espr.push("(" + qui.map(id => "@" + id).join(" or ") + ")");
  }
  if (BATTERIA) espr.push("@" + BATTERIA);
  if (TAG) espr.push("(" + TAG + ")");
  espr.push("not @manuale");
  const tags = espr.join(" and ");
  if (fs.existsSync(REPORT)) fs.unlinkSync(REPORT);
  const { loadConfiguration, runCucumber } = require("@cucumber/cucumber/api");
  process.chdir(__dirname);
  console.log("Prove BDD: " + tags);
  const { runConfiguration } = await loadConfiguration({ provided: { tags } }, { cwd: __dirname });
  await runCucumber(runConfiguration, { cwd: __dirname });
  const nuove = leggiReport();
  // le prove manuali si elencano sempre (anche nei giri parziali di GitHub), tranne quando si sceglie un tag
  const man = manuali(s => (!SOLO || SOLO.includes(s.id)) && (!BATTERIA || s.batteria === BATTERIA) && !TAG);
  const ok = nuove.filter(p => p.esito === "superata").length;
  nuove.filter(p => p.esito !== "superata").forEach(p => console.log("FALLITA " + p.id + " " + p.descrizione + "\n       → " + p.dettaglio));
  console.log("\nProve BDD: " + nuove.length + " scenari · superati: " + ok + " · falliti: " + (nuove.length - ok) + " · manuali (non eseguiti): " + man.length);
  if (!SOLO) scrivi(nuove.concat(man));
  if (nuove.length - ok) process.exitCode = 1;
})().catch(e => {
  // se Cucumber non parte, la dashboard deve diventare rossa (non verde per finta)
  console.error(e); process.exitCode = 1;
  if (!SOLO) scrivi([{ id: "BDD", descrizione: "Le prove Cucumber non sono partite", requisiti: [], esito: "fallita", dettaglio: String(e && e.message || e).slice(0, 700), ms: 0, tipo: "bdd" }]);
});
