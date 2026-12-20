// Passi delle batterie 🎨 Profilo e 🔒 Privacy: stagione, silhouette, misure, cancella tutto, copia di sicurezza.
"use strict";
const fs = require("fs");
const { Given, When, Then } = require("@cucumber/cucumber");
const A = require("./aiuti.js");
const { vaiA } = require("./comuni.steps.js");

const sezione = (p, titolo) => p.locator("main section.card", { has: p.locator("p.eyebrow", { hasText: new RegExp("^" + titolo + "$") }) });
async function profiloNelTelefono(p) { return JSON.parse((await A.locale(p))["fitmood.profilo"] || "{}"); }

/* ---------- stagione ---------- */
When("tocca la stagione {string}", async function (s) { await (await this.p()).getByRole("group", { name: "Scegli la tua stagione" }).getByRole("button", { name: s, exact: true }).click(); });
When("tocca la silhouette {string}", async function (s) { await (await this.p()).getByRole("group", { name: "Scegli la tua silhouette" }).getByRole("button", { name: s, exact: true }).click(); });
Then("le stagioni proposte sono {string}", async function (l) {
  const t = await (await this.p()).getByRole("group", { name: "Scegli la tua stagione" }).getByRole("button").allTextContents();
  A.assert(t.join(", ") === A.lista(l).join(", "), "Stagioni: «" + t.join(", ") + "»");
});
Then("le silhouette proposte sono {string}", async function (l) {
  const t = await (await this.p()).getByRole("group", { name: "Scegli la tua silhouette" }).getByRole("button").allTextContents();
  A.assert(t.join(", ") === A.lista(l).join(", "), "Silhouette: «" + t.join(", ") + "»");
});
// i colori sono figure con il nome, subito dopo il titoletto ("I tuoi colori", "Da evitare vicino al viso")
const coloriDopo = (p, titolo) => p.locator("p.eyebrow", { hasText: titolo }).locator("xpath=following-sibling::div[contains(@class,'swatches')][1]/figure");
Then("vede {int} colori in {string} e {int} in {string}", async function (n1, t1, n2, t2) {
  const p = await this.p(); await p.locator("p.eyebrow", { hasText: t1 }).waitFor();
  const a = await coloriDopo(p, t1).count(), b = await coloriDopo(p, t2).count();
  A.assert(a === n1 && b === n2, "«" + t1 + "»: " + a + " colori, «" + t2 + "»: " + b + " (attesi " + n1 + " e " + n2 + ")");
});
Then("tra {string} c'è {string}", async function (titolo, colore) {
  const c = (await coloriDopo(await this.p(), titolo).allTextContents()).map(x => x.trim());
  A.assert(c.includes(colore), "Tra «" + titolo + "» non c'è «" + colore + "»: " + c.join(", "));
});
Then("nel telefono la stagione salvata è {string}, scelta a mano", async function (k) {
  const a = (await profiloNelTelefono(await this.p())).armocromia;
  A.assert(a && a.stagione === k && a.manuale === true, "Nel telefono la stagione è " + JSON.stringify(a));
});
Then("nel telefono la silhouette salvata è {string}, scelta a mano", async function (k) {
  const s = (await profiloNelTelefono(await this.p())).silhouette;
  A.assert(s && s.forma === k && s.manuale === true, "Nel telefono la silhouette è " + JSON.stringify(s));
});
Then("la silhouette ha {int} consigli di stile", async function (n) {
  const p = await this.p();
  await sezione(p, "Silhouette").locator(".why li").first().waitFor();
  const k = await sezione(p, "Silhouette").locator(".why li").count();
  A.assert(k === n, "La silhouette ha " + k + " consigli invece di " + n);
});
Then("la palette è tornata quella d'esempio", async function () {
  const p = await this.p();
  await A.vedo(p, "Scopri la tua palette"); await A.vedo(p, "Scopri la tua silhouette");
  await vaiA(p, "Oggi"); await A.vedo(p, "Scopri la tua palette");
});

/* ---------- misure ---------- */
When("scrive le misure:", async function (tabella) {
  const p = await this.p(), d = tabella.rowsHash();
  await p.locator("#pAlt").fill(d.altezza); await p.locator("#pAlt").press("Tab");
  await p.locator("#pTag").selectOption(d.taglia);
});
Then("dopo aver ricaricato la pagina, nel Profilo le misure sono {int} e {string}", async function (alt, taglia) {
  const p = await this.p(); await p.reload(); await p.locator(".benvenuto, main").first().waitFor();
  await vaiA(p, "Profilo");
  const a = await p.locator("#pAlt").inputValue(), t = await p.locator("#pTag").inputValue();
  A.assert(a === String(alt) && t === taglia, "Dopo aver ricaricato le misure sono «" + a + "» e «" + t + "»");
});

/* ---------- cancella tutto ---------- */
Given("ha cancellato tutti i suoi dati", async function () {
  const p = await this.p(); this.risposta = true;
  await vaiA(p, "Profilo");
  await p.getByRole("button", { name: "Cancella tutti i miei dati" }).click();
  await A.avviso(p, { segno: { doc: null } }, "Fatto:");
});
Then("nel telefono non restano dati miei con il nome {string}", async function (prefisso) {
  const p = await this.p(); await p.waitForTimeout(300);
  const l = await A.locale(p);
  const resti = Object.keys(l).filter(k => k.startsWith(prefisso)).filter(k => {
    // il meteo di Salerno (città predefinita) riscaricato subito dopo non è un dato personale
    if (k === "fitmood.meteo") { try { return JSON.parse(l[k]).citta !== "Salerno"; } catch (e) { return true; } }
    return true;
  });
  A.assert(!resti.length, "Nel telefono restano: " + resti.map(k => k + "=" + l[k].slice(0, 80)).join(" | "));
});

/* ---------- copia di sicurezza ---------- */
Then("si scarica il file {string}", async function (nome) {
  const p = await this.p(), atteso = nome.replace("<oggi>", A.isoData(new Date()));
  for (let i = 0; i < 50 && !this.scaricati.length; i++) await p.waitForTimeout(100);
  A.assert(this.scaricati.length === 1, "Si sono scaricati " + this.scaricati.length + " file");
  const f = this.scaricati[0].suggestedFilename();
  A.assert(f === atteso, "Il file si chiama «" + f + "» invece di «" + atteso + "»");
  this.copia = JSON.parse(fs.readFileSync(await this.scaricati[0].path(), "utf8"));
});
Then("la copia contiene i capi {string} e la stagione {string}", function (nomi, stagione) {
  const c = this.copia;
  A.assert(c.app === "FitMood AI" && Array.isArray(c.capi), "Il file non sembra una copia di FitMood");
  const n = c.capi.map(x => x.nome).sort();
  A.assert(JSON.stringify(n) === JSON.stringify(A.lista(nomi).sort()), "Nella copia ci sono i capi «" + n.join(", ") + "»");
  A.assert(c.profilo && c.profilo.armocromia && c.profilo.armocromia.stagione === stagione, "Nella copia la stagione è " + JSON.stringify(c.profilo));
});
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEklEQVR4nGNYvGr64lXTGSAUADUuB5HmBWbgAAAAAElFTkSuQmCC";   // 2×2 pixel color salvia
function copia(capi, stagione) {
  return { app: "FitMood AI", versione: 1, data: new Date().toISOString(), capi,
    profilo: stagione ? { armocromia: { stagione, sottotono: "caldo", manuale: true } } : {}, look: [], preferiti: [] };
}
Given("una copia di sicurezza con la stagione {string} e i capi:", function (stagione, tabella) {
  const capi = tabella.hashes().map(r => { const c = A.capoDa(r); c.foto = /^(sì|si)$/i.test(r.foto || "") ? PNG : null; return c; });
  this.file = { name: "fitmood-copia.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(copia(capi, stagione))) };
});
Given("un file JSON qualsiasi che non è una copia di FitMood", function () {
  this.file = { name: "altro.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ app: "Altro", capi: "no" })) };
});
Given("una copia di sicurezza con un capo il cui colore è {string}", function (colore) {
  const capi = [
    Object.assign(A.capoDa({ nome: "Maglia strana", tipo: "Top", colore: "rosso" }), { colore }),
    A.capoDa({ nome: "Pantaloni neri", tipo: "Pantaloni", colore: "nero" }),
    A.capoDa({ nome: "Sneakers bianche", tipo: "Sneakers", colore: "bianco" })
  ];
  this.file = { name: "fitmood-copia.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(copia(capi, null))) };
});
async function ripristina() {
  const p = await this.p();
  A.assert(this.file, "Manca il passo che prepara il file della copia");
  await A.scegliFile(p, p.getByRole("button", { name: "⬆️ Ripristina" }), this.file);
}
When("ripristina la copia di sicurezza", ripristina);
Given("ha ripristinato la copia di sicurezza", async function () {
  await ripristina.call(this);
  await A.avviso(await this.p(), { segno: { doc: null } }, "Ripristinato");
});
Then("nessun codice nascosto è stato eseguito", async function () {
  const p = await this.p(); await p.waitForTimeout(500);
  const eseguito = await p.evaluate(() => typeof window.__attacco !== "undefined");
  A.assert(!eseguito, "Il codice nascosto nel testo è stato ESEGUITO dall'app (window.__attacco è stato impostato)");
});
