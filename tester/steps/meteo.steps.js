// Passi della batteria 🌤️ Meteo e valigia. Le richieste a Open-Meteo sono finte e registrate (this.richiesteMeteo).
"use strict";
const { Given, When, Then } = require("@cucumber/cucumber");
const A = require("./aiuti.js");
const { aspettaValigia } = require("./armadio.steps.js");

const schedaMeteo = p => p.locator("main button.meteo");
async function testoMeteo(p) { return (await schedaMeteo(p).innerText({ timeout: 500 })).replace(/\s+/g, " ").trim(); }
async function meteoMostra(p, testi) {
  let t = "";
  for (let i = 0; i < 50; i++) {
    t = await testoMeteo(p).catch(() => "");
    if (testi.every(x => t.includes(x))) return;
    await p.waitForTimeout(100);
  }
  throw new Error("La scheda meteo dice «" + t + "»: manca " + testi.filter(x => !t.includes(x)).map(x => "«" + x + "»").join(", "));
}
Then("la scheda meteo mostra {string}", async function (a) { await meteoMostra(await this.p(), [a]); });
Then("la scheda meteo mostra {string} e {string}", async function (a, b) { await meteoMostra(await this.p(), [a, b]); });
Then("la scheda meteo mostra {string}, {string} e {string}", async function (a, b, c) { await meteoMostra(await this.p(), [a, b, c]); });
Then("la scheda meteo mostra il consiglio {string}", async function (a) { await meteoMostra(await this.p(), [a]); });

const previsioni = m => m.richiesteMeteo.map(u => new URL(u)).filter(u => u.hostname === "api.open-meteo.com");
const ricerche = m => m.richiesteMeteo.map(u => new URL(u)).filter(u => u.hostname === "geocoding-api.open-meteo.com");
Then("il meteo è stato chiesto per latitudine {float} e longitudine {float}", async function (lat, lon) {
  const p = await this.p();
  for (let i = 0; i < 50; i++) {
    if (previsioni(this).some(u => +u.searchParams.get("latitude") === lat && +u.searchParams.get("longitude") === lon)) return;
    await p.waitForTimeout(100);
  }
  throw new Error("Nessuna richiesta del meteo per " + lat + ", " + lon + ". Richieste: " + (previsioni(this).map(u => u.searchParams.get("latitude") + "," + u.searchParams.get("longitude")).join(" | ") || "nessuna"));
});
Then("il meteo è stato chiesto {int} volte", async function (n) {
  const p = await this.p(); await p.locator("main, .benvenuto").first().waitFor(); await p.waitForTimeout(600);
  const k = previsioni(this).length;
  A.assert(k === n, "Il meteo è stato chiesto " + k + " volte invece di " + n);
});
Then("ogni richiesta al meteo contiene solo i campi {string}", async function (campi) {
  const p = await this.p(), ok = A.lista(campi);
  for (let i = 0; i < 50 && !previsioni(this).length; i++) await p.waitForTimeout(100);
  A.assert(previsioni(this).length, "Nessuna richiesta del meteo");
  for (const u of this.richiesteMeteo.map(x => new URL(x))) {
    const extra = [...u.searchParams.keys()].filter(k => !ok.includes(k) && !(u.hostname.startsWith("geocoding") && ["name", "count", "language", "format"].includes(k)));
    A.assert(!extra.length, "La richiesta " + u.href + " contiene anche: " + extra.join(", "));
    A.assert(u.pathname.length < 40 && u.href.length < 400, "Richiesta sospetta (troppo lunga): " + u.href);
  }
});
Then("nessuna foto è uscita dal telefono: fuori dal sito dell'app è andata solo la richiesta del meteo", function () {
  A.assert(!this.esterne.length, "Richieste a siti non previsti: " + this.esterne.join(", "));
  this.richiesteMeteo.forEach(u => A.assert(u.length < 400 && !/data:|base64|blob:/.test(u), "Richiesta al meteo sospetta: " + u.slice(0, 200)));
});

/* ---------- scegliere la città ---------- */
async function apriSchedaMeteo(p) { await schedaMeteo(p).click(); await p.locator("#cNome").waitFor(); }
Given("ha aperto la scheda del meteo", async function () { await apriSchedaMeteo(await this.p()); });
Given("ha scritto la città {string}", async function (c) { await (await this.p()).locator("#cNome").fill(c); });
async function cerca(p, c) {
  await p.locator("#cNome").fill(c); await p.locator("#cCerca").click();
  await p.locator("#cRis .opz").first().waitFor();
}
Given("ha cercato la città {string}", async function (c) { await cerca(await this.p(), c); });
async function scegliRisultato(p, nome) { await p.locator("#cRis .opz", { has: p.locator("b", { hasText: new RegExp("^" + nome + "$") }) }).click(); }
When("sceglie il risultato {string}", async function (nome) { await scegliRisultato(await this.p(), nome); });
Given("ha scelto la città {string} dalla scheda del meteo", async function (nome) {
  const p = await this.p(); await apriSchedaMeteo(p); await cerca(p, nome); await scegliRisultato(p, nome);
  await A.avviso(p, { segno: { doc: null } }, "Meteo di " + nome);
});
Then("i risultati della ricerca sono:", async function (tabella) {
  const p = await this.p(); await p.locator("#cRis .opz").first().waitFor();
  const r = await p.locator("#cRis .opz").evaluateAll(l => l.map(b => ({ città: b.querySelector("b").textContent, dove: b.querySelector("small").textContent })));
  const a = tabella.hashes();
  A.assert(JSON.stringify(r) === JSON.stringify(a), "Risultati: " + JSON.stringify(r) + " invece di " + JSON.stringify(a));
  A.assert(r.length <= 5, "Più di 5 risultati");
});
Then("la ricerca ha inviato solo il nome {string}", function (nome) {
  const r = ricerche(this);
  A.assert(r.length === 1, "Ricerche fatte: " + r.length);
  const u = r[0];
  A.assert(u.searchParams.get("name") === nome, "La ricerca ha inviato il nome «" + u.searchParams.get("name") + "»");
  A.assert(+u.searchParams.get("count") <= 5, "La ricerca chiede " + u.searchParams.get("count") + " risultati");
  const extra = [...u.searchParams.keys()].filter(k => !["name", "count", "language", "format"].includes(k));
  A.assert(!extra.length, "La ricerca invia anche: " + extra.join(", "));
});

/* ---------- posizione ---------- */
Given("il telefono è a latitudine {float} e longitudine {float} e dà il permesso", function (lat, lon) { this.posizione = { latitude: lat, longitude: lon }; });
Given("il telefono non dà il permesso per la posizione", function () { this.posizione = null; });

/* ---------- meteo salvato ---------- */
Given("nel telefono c'è il meteo di {string} salvato {int} minuti fa", function (citta, min) {
  this.salva("fitmood.meteo", { citta, gradi: 18, max: 20, min: 12, cielo: "Sereno", icona: "☀️", pioggia: false, vero: true, ora: Date.now() - min * 60000 });
});

/* ---------- valigia ---------- */
const senzaVariante = t => t.replace(/\uFE0F/g, "").replace(/\s+/g, " ").trim();
Then("i giorni della valigia sono:", async function (tabella) {
  const p = await this.p(); await aspettaValigia(p);
  const g = await p.locator("#valigia .day").evaluateAll(l => l.map(d => ({ b: d.querySelector("b").innerText, occ: d.querySelector(":scope > span.muted.small").textContent })));
  const a = tabella.hashes();
  A.assert(g.length === a.length, "La valigia ha " + g.length + " giorni invece di " + a.length);
  a.forEach((r, i) => {
    const b = senzaVariante(g[i].b);
    A.assert(b.includes(r.giorno) && b.includes(senzaVariante(r.meteo)), "Il " + r.giorno + " dice «" + b + "» invece di «" + r.giorno + " " + r.meteo + "»");
    A.assert(g[i].occ.trim() === r.occasione, "L'occasione del " + r.giorno + " è «" + g[i].occ + "» invece di «" + r.occasione + "»");
  });
});
Then("vede la frase {string} con il numero dei capi usati", async function (inizio) {
  const p = await this.p(); await aspettaValigia(p);
  const t = (await p.locator("#valigia").innerText()).replace(/\s+/g, " ");
  const m = new RegExp(inizio.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " (\\d+) capi").exec(t);
  A.assert(m && +m[1] >= 2, "Non trovo «" + inizio + " N capi» nella valigia: «" + t.slice(0, 200) + "»");
});
