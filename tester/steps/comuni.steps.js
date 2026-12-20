// Passi comuni a tutte le batterie: aprire l'app, navigare, toccare, vedere testi e avvisi,
// preparare i dati nel telefono (capi, profilo, diario, preferiti, città) e il meteo finto.
"use strict";
const { Given, When, Then } = require("@cucumber/cucumber");
const A = require("./aiuti.js");

/* ---------- aprire l'app e navigare ---------- */
Given("un telefono senza capi miei", function () { /* ogni scenario parte già da un telefono nuovo */ });
async function apri() { await this.p(); }
When("apre l'app", apri);
Given("ha aperto l'app", apri);

async function saltaBenvenuto(p) {
  const inizia = p.getByRole("button", { name: "Inizia", exact: true });
  if (await inizia.isVisible()) { await inizia.click(); await p.locator("main").waitFor(); }
}
async function vaiA(p, pagina) {
  await saltaBenvenuto(p);
  await p.locator("nav.bar").getByRole("button", { name: pagina, exact: true }).click();
  await p.locator("main").waitFor();
}
Given("l'app è aperta sulla pagina {string}", async function (pagina) { await vaiA(await this.p(), pagina); });
When("apre la pagina {string}", async function (pagina) { await vaiA(await this.p(), pagina); });

async function scheda(p, nome) { await p.locator(".seg").getByRole("button", { name: nome, exact: true }).click(); }
Given("l'app è aperta sulla scheda {string} di Outfit", async function (nome) { const p = await this.p(); await vaiA(p, "Outfit"); await scheda(p, nome); });
When("apre la scheda {string} di Outfit", async function (nome) { const p = await this.p(); await vaiA(p, "Outfit"); await scheda(p, nome); });
When("tocca la scheda {string}", async function (nome) { await scheda(await this.p(), nome); });

// ricarica la pagina; se compare il benvenuto (succede quando non ci sono capi miei) tocca "Inizia", come farebbe l'utente
async function ricarica() {
  const p = await this.p();
  await p.reload(); await p.locator(".benvenuto, main").first().waitFor();
  await saltaBenvenuto(p);
}
When("ricarica la pagina", ricarica);
Given("ha ricaricato la pagina", ricarica);

/* ---------- toccare ---------- */
// cerca il pulsante prima con il nome esatto, poi con il nome che contiene il testo
async function pulsante(p, nome) {
  const esatto = p.getByRole("button", { name: nome, exact: true }).filter({ visible: true });
  if (await esatto.count()) return esatto.first();
  return p.getByRole("button", { name: nome }).filter({ visible: true }).first();
}
async function tocca(nome) {
  const p = await this.p();
  // se il pulsante apre la scelta di un file (fotocamera, galleria), la si ricorda per i Then
  this.sceltaFile = p.waitForEvent("filechooser", { timeout: 2000 }).catch(() => null);
  await (await pulsante(p, nome)).click();
}
When("tocca il pulsante {string}", tocca);
Given("ha toccato il pulsante {string}", tocca);
When("tocca {string}", tocca);
When("tocca il primo pulsante {string}", async function (nome) {
  const p = await this.p();
  await p.getByRole("button", { name: nome }).filter({ visible: true }).first().click();
});

Given("alla domanda di conferma risponderà {string}", function (r) {
  A.assert(/^(OK|Annulla)$/.test(r), "Risposta non valida: usa \"OK\" o \"Annulla\"");
  this.risposta = r === "OK";
});

/* ---------- vedere ---------- */
Then("vede {string}", async function (testo) { await A.vedo(await this.p(), testo); });
Then("non vede {string}", async function (testo) { await A.nonVedo(await this.p(), testo); });
Then("vede il pulsante {string}", async function (nome) {
  const p = await this.p();
  try { await (await pulsante(p, nome)).waitFor({ state: "visible" }); }
  catch (e) { throw new Error("Non vedo il pulsante «" + nome + "»"); }
});
Then("non vede il pulsante {string}", async function (nome) {
  const p = await this.p(); await p.waitForTimeout(150);
  const n = await p.getByRole("button", { name: nome }).filter({ visible: true }).count();
  A.assert(n === 0, "Il pulsante «" + nome + "» c'è, ma non dovrebbe esserci");
});
Then("vede i pulsanti {string}", async function (nomi) {
  const p = await this.p();
  for (const nome of A.lista(nomi)) {
    try { await (await pulsante(p, nome)).waitFor({ state: "visible" }); }
    catch (e) { throw new Error("Non vedo il pulsante «" + nome + "»"); }
  }
});
Then("vede l'etichetta {string}", async function (t) { await (await this.p()).locator(".proto", { hasText: t }).first().waitFor(); });
Then("non vede l'etichetta {string}", async function (t) {
  const p = await this.p(); await p.waitForTimeout(150);
  A.assert(await p.locator(".proto", { hasText: t }).count() === 0, "L'etichetta «" + t + "» c'è ancora");
});
Then("compare l'avviso {string}", async function (testo) { await A.avviso(await this.p(), this, testo); });
Then("il titolo della pagina è {string}", async function (titolo) {
  const p = await this.p();
  await p.waitForFunction(t => { const h = document.querySelector("main h1"); return h && h.textContent.trim() === t; }, titolo, { timeout: A.ATTESA })
    .catch(async () => { throw new Error("Il titolo è «" + await p.locator("main h1").first().textContent().catch(() => "?") + "» invece di «" + titolo + "»"); });
});
Then("la scheda {string} è evidenziata", async function (nome) {
  const b = (await this.p()).locator(".seg").getByRole("button", { name: nome, exact: true });
  A.assert(await b.getAttribute("aria-pressed") === "true", "La scheda «" + nome + "» non è evidenziata");
});
Then("la barra in basso ha i pulsanti:", async function (tabella) {
  const p = await this.p();
  const nomi = await p.locator("nav.bar button").evaluateAll(l => l.map(b => (b.getAttribute("aria-label") || b.textContent).trim()));
  const attesi = tabella.raw().map(r => r[0].trim());
  A.assert(JSON.stringify(nomi) === JSON.stringify(attesi), "La barra in basso ha: " + nomi.join(", ") + " invece di: " + attesi.join(", "));
});
Then("vede le scelte:", async function (tabella) {
  const p = await this.p();
  await p.locator(".velo .opz").first().waitFor();
  const scelte = await p.locator(".velo .opz b").allTextContents();
  const attese = tabella.raw().map(r => r[0].trim());
  A.assert(JSON.stringify(scelte) === JSON.stringify(attese), "Le scelte sono: " + scelte.join(" | ") + " invece di: " + attese.join(" | "));
});
Then("l'app ha chiesto {string}", function (domanda) {
  A.assert(this.dialoghi.some(d => d.includes(domanda)), "L'app non ha chiesto «" + domanda + "». Domande fatte: " + (this.dialoghi.join(" | ") || "nessuna"));
});

/* ---------- dati preparati nel telefono ---------- */
Given("nell'armadio ci sono i miei capi:", function (tabella) { this.aggiungiCapi(tabella.hashes().map(A.capoDa)); });

const STAGIONI = { primavera: "caldo", estate: "freddo", autunno: "caldo", inverno: "freddo" };
Given("ha scelto la stagione {string}", function (s) {
  const k = s.toLowerCase(); A.assert(STAGIONI[k], "Stagione sconosciuta: " + s);
  this.profilo({ armocromia: { stagione: k, sottotono: STAGIONI[k], manuale: true } });
});
const FORME = { clessidra: "clessidra", pera: "triangolo", "triangolo invertito": "triangolo invertito", rettangolo: "rettangolo", mela: "ovale" };
Given("ha scelto la silhouette {string}", function (s) {
  const k = FORME[s.toLowerCase()]; A.assert(k, "Silhouette sconosciuta: " + s);
  this.profilo({ silhouette: { forma: k, manuale: true } });
});
Given("ha salvato le misure {int} e {string}", function (alt, taglia) { this.profilo({ misure: { altezza: String(alt), taglia } }); });

// nome di un capo (mio o d'esempio) → id
function idDi(mondo, nome) {
  const mio = mondo.semi.capi.find(c => c.nome === nome);
  const id = mio ? mio.id : A.ESEMPI[nome];
  A.assert(id, "Capo sconosciuto: «" + nome + "» (né tra i miei capi né tra quelli d'esempio)");
  return id;
}
Given("nel diario ci sono i look:", function (tabella) {
  const looks = tabella.hashes().map(r => ({ data: A.isoData(A.data(r.quando)), ids: A.lista(r.capi).map(n => idDi(this, n)), foto: false }));
  looks.sort((a, b) => a.data.localeCompare(b.data));
  this.salva("fitmood.look", looks);
});
Given("nel diario ci sono look per {int} giorni di fila fino a ieri", function (n) {
  const looks = [];
  for (let i = n; i >= 1; i--) looks.push({ data: A.isoData(A.data(i === 1 ? "ieri" : i + " giorni fa")), ids: ["t1", "b1", "s1"], foto: false });
  this.salva("fitmood.look", looks);
});
Given("tra i preferiti c'è l'outfit {string}", function (capi) {
  this.salva("fitmood.preferiti", [{ ids: A.lista(capi).map(n => idDi(this, n)), occ: "lavoro", stile: "classico", data: A.isoData(new Date()) }]);
});

/* ---------- meteo finto ---------- */
const TEMPO = { sereno: 0, nuvoloso: 3, nebbia: 45, pioggia: 61, neve: 71, temporale: 95 };
function codice(tempo) { A.assert(tempo in TEMPO, "Tempo sconosciuto: «" + tempo + "» (validi: " + Object.keys(TEMPO).join(", ") + ")"); return TEMPO[tempo]; }
Given("il meteo di adesso è {int}° e {word}", function (g, tempo) { this.meteo = { gradi: g, codice: codice(tempo) }; });
Given("il meteo di adesso è {int}° e {word}, minima {int}° e massima {int}°", function (g, tempo, min, max) {
  this.meteo = { gradi: g, codice: codice(tempo) }; this.previsioni = [{ max, min, codice: codice(tempo) }];
});
Given("le previsioni dei prossimi giorni sono:", function (tabella) {
  this.previsioni = tabella.hashes().map(r => ({ max: +r.massima, codice: codice(r.tempo) }));
});
Given("la rete non funziona", function () { this.rete = "assente"; });
Given("la città del meteo è {string}", function (nome) {
  const c = { Milano: [45.46427, 9.18951], Roma: [41.89193, 12.51133], Parigi: [48.85341, 2.3488] }[nome];
  A.assert(c, "Città finta sconosciuta: " + nome);
  this.salva("fitmood.citta", { nome, lat: c[0], lon: c[1] });
});

module.exports = { pulsante, vaiA, saltaBenvenuto, idDi };
