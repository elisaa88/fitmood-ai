// Catalogo delle prove: legge i file .feature e dice, per ogni prova (@B01…), a quale batteria appartiene,
// quali criteri di Giovanna verifica (@AC-…), se è "fumo" (gira sempre) o "manuale" (da fare a mano).
// La batteria è il tag della Feature (es. @armadio) e deve esistere in batterie.json.
// Uso da solo:  node catalogo.js   → stampa il riepilogo delle batterie.
"use strict";
const fs = require("fs");
const path = require("path");
const { AstBuilder, GherkinClassicTokenMatcher, Parser, compile } = require("@cucumber/gherkin");
const { IdGenerator } = require("@cucumber/messages");

const FEATURES = path.join(__dirname, "features");
const conf = JSON.parse(fs.readFileSync(path.join(__dirname, "batterie.json"), "utf8"));

/** Tutti gli scenari (una riga per ogni esempio degli Scenario Outline), con tag e passi. */
function scenari() {
  const out = [];
  for (const f of fs.readdirSync(FEATURES).filter(x => x.endsWith(".feature")).sort()) {
    const uri = "features/" + f, id = IdGenerator.incrementing();
    const doc = new Parser(new AstBuilder(id), new GherkinClassicTokenMatcher()).parse(fs.readFileSync(path.join(FEATURES, f), "utf8"));
    const batteria = ((doc.feature.tags || []).map(t => t.name.slice(1)).find(t => conf.batterie[t])) || null;
    if (!batteria) throw new Error(uri + ": la Feature non ha il tag di una batteria di batterie.json");
    for (const p of compile(doc, uri, id)) {
      const tag = p.tags.map(t => t.name);
      const prova = (tag.find(t => /^@B\d+$/.test(t)) || "").slice(1);
      if (!prova) throw new Error(uri + ": lo scenario «" + p.name + "» non ha il numero di prova (@Bnn)");
      out.push({
        id: prova, nome: p.name, feature: f, batteria, tag,
        requisiti: tag.filter(t => /^@AC-/.test(t)).map(t => t.slice(1)),
        fumo: tag.includes("@fumo"), manuale: tag.includes("@manuale"),
        gherkin: p.steps.map(s => s.text)   // il testo dei passi (le parole chiave si aggiungono dal report)
      });
    }
  }
  return out;
}

/** { prove: { B01: ["avvio"] }, fumo: ["B01", …], manuali: ["B99", …] } */
function catalogo() {
  const prove = {}, fumo = new Set(), manuali = new Set();
  for (const s of scenari()) {
    prove[s.id] = prove[s.id] || [];
    if (!prove[s.id].includes(s.batteria)) prove[s.id].push(s.batteria);
    if (s.fumo) fumo.add(s.id);
    if (s.manuale) manuali.add(s.id);
  }
  return { prove, fumo: [...fumo], manuali: [...manuali] };
}

module.exports = { conf, scenari, catalogo };

if (require.main === module) {
  const s = scenari();
  for (const b of Object.keys(conf.batterie)) {
    const qui = s.filter(x => x.batteria === b);
    console.log(conf.batterie[b].nome.padEnd(20) + " prove: " + new Set(qui.map(x => x.id)).size + " · scenari: " + qui.length + " · manuali: " + qui.filter(x => x.manuale).length);
  }
  console.log("Totale: " + new Set(s.map(x => x.id)).size + " prove, " + s.length + " scenari (" + s.filter(x => x.manuale).length + " manuali), fumo: " + catalogo().fumo.join(", "));
}
