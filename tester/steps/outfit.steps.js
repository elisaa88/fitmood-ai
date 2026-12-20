// Passi delle batterie 🚪 Avvio e ✨ Outfit: benvenuto, diario dei look, preferiti.
"use strict";
const { Given, When, Then } = require("@cucumber/cucumber");
const A = require("./aiuti.js");
const { capiOutfitDelGiorno, proposte } = require("./armadio.steps.js");

Then("il benvenuto mostra un mosaico di {int} capi d'esempio", async function (n) {
  const k = await (await this.p()).locator(".benvenuto .mosaico .tile").count();
  A.assert(k === n, "Il mosaico ha " + k + " capi invece di " + n);
});

/* ---------- diario ---------- */
// nomi dei capi (miei salvati nel telefono o d'esempio) per tradurre gli id del diario
async function nomiDegliId(p) {
  const m = {}; Object.entries(A.ESEMPI).forEach(([n, id]) => { m[id] = n; });
  (await A.capiNelTelefono(p)).forEach(c => { m[c.id] = c.nome; });
  return m;
}
async function diarioNelTelefono(p) { return JSON.parse((await A.locale(p))["fitmood.look"] || "[]"); }
async function controllaDiario(p, n, nomiAttesi) {
  const oggi = A.isoData(new Date());
  let d = [];
  for (let i = 0; i < 30; i++) { d = await diarioNelTelefono(p); if (d.length === n && d[d.length - 1].data === oggi) break; await p.waitForTimeout(100); }
  A.assert(d.length === n, "Il diario nel telefono ha " + d.length + " look invece di " + n + ": " + JSON.stringify(d));
  const l = d[d.length - 1];
  A.assert(l.data === oggi, "L'ultimo look è del " + l.data + ", non di oggi (" + oggi + ")");
  const nomi = await nomiDegliId(p), capi = l.ids.map(id => nomi[id] || id).sort();
  A.assert(JSON.stringify(capi) === JSON.stringify(nomiAttesi.slice().sort()), "Il look di oggi ha i capi «" + capi.join(", ") + "» invece di «" + nomiAttesi.join(", ") + "»");
}
Then("il diario nel telefono ha {int} look, di oggi, con i capi dell'outfit del giorno", async function (n) {
  await controllaDiario(await this.p(), n, this.outfitPrima);
});
Then("il diario nel telefono ha {int} look, di oggi, con i capi {string}", async function (n, nomi) {
  await controllaDiario(await this.p(), n, A.lista(nomi));
});
const vociDiario = p => p.locator("section.card", { has: p.getByText("Diario dei look", { exact: true }) }).locator(".stack", { has: p.locator("b.small") });
Then("il diario mostra in quest'ordine i giorni {string}", async function (giorni) {
  const p = await this.p();
  const date = await vociDiario(p).locator("b.small").allTextContents();
  const attese = A.lista(giorni).map(g => A.dataBella(A.data(g)));
  A.assert(JSON.stringify(date) === JSON.stringify(attese), "Il diario mostra «" + date.join(" | ") + "» invece di «" + attese.join(" | ") + "»");
});
Then("il look di {string} mostra {string}", async function (giorno, nomi) {
  const p = await this.p();
  const voce = vociDiario(p).filter({ has: p.locator("b.small", { hasText: A.dataBella(A.data(giorno)) }) });
  const capi = (await A.capiIn(voce)).sort();
  A.assert(JSON.stringify(capi) === JSON.stringify(A.lista(nomi).sort()), "Il look di " + giorno + " mostra «" + capi.join(", ") + "» invece di «" + nomi + "»");
});
Then("il diario mostra {int} giorni", async function (n) {
  const k = await vociDiario(await this.p()).count();
  A.assert(k === n, "Il diario mostra " + k + " giorni invece di " + n);
});

/* ---------- preferiti ---------- */
async function salvaProposta(testo, n) {
  const p = await this.p();
  await proposte(p).nth(n - 1).getByRole("button", { name: testo, exact: true }).click();
  await proposte(p).nth(n - 1).locator("[data-az=salva]").waitFor();
}
When("tocca {string} sulla proposta {int}", salvaProposta);
Given("ha toccato {string} sulla proposta {int}", async function (testo, n) {
  await salvaProposta.call(this, testo, n);
  const p = await this.p();
  await p.waitForFunction(() => (localStorage.getItem("fitmood.preferiti") || "[]") !== "[]");
});
Then("la proposta {int} dice {string}", async function (n, testo) {
  const b = proposte(await this.p()).nth(n - 1).locator("[data-az=salva]");
  const t = (await b.textContent()).trim();
  A.assert(t === testo, "Il pulsante della proposta " + n + " dice «" + t + "» invece di «" + testo + "»");
});
Then("nel telefono c'è {int} outfit preferito", async function (n) {
  const p = await this.p();
  const l = JSON.parse((await A.locale(p))["fitmood.preferiti"] || "[]");
  A.assert(l.length === n, "Nel telefono ci sono " + l.length + " outfit preferiti invece di " + n);
});

module.exports = { nomiDegliId, capiOutfitDelGiorno };
