// Passi della batteria 👗 Armadio: scheda "Nuovo capo", filtri, dettaglio, eliminazione, Casa e notte.
"use strict";
const { Given, When, Then } = require("@cucumber/cucumber");
const A = require("./aiuti.js");
const { vaiA } = require("./comuni.steps.js");

/* ---------- foglio "Aggiungi" e scheda "Nuovo capo" ---------- */
async function apriFoglio(p) {
  if (await p.locator(".velo .opz").count()) return;
  await p.locator("nav.bar").getByRole("button", { name: "Aggiungi al tuo armadio" }).click();
  await p.locator(".velo .opz").first().waitFor();
}
Given("ha aperto il foglio {string}", async function (nome) {
  A.assert(nome === "Aggiungi al tuo armadio", "Foglio sconosciuto: " + nome);
  const p = await this.p(); await vaiA(p, "Oggi"); await apriFoglio(p);
});
async function scegliOpzione(nome) {
  const p = await this.p();
  this.sceltaFile = p.waitForEvent("filechooser", { timeout: 3000 }).catch(() => null);
  await p.locator(".velo .opz", { hasText: nome }).first().click();
}
When("sceglie {string}", scegliOpzione);
Given("ha aperto la scheda {string}", async function (nome) {
  const p = await this.p(); await vaiA(p, "Oggi"); await apriFoglio(p);
  await scegliOpzione.call(this, nome);
  await p.locator("#nCat").waitFor();
});

async function scegliCategoria(p, nome) { await p.locator("#nCat").getByRole("button", { name: nome, exact: true }).click(); }
async function scegliTipo(p, nome) { await p.locator("#nTipo").getByRole("button", { name: nome, exact: true }).click(); }
async function scegliColore(p, nome) { await p.locator("#nCol").getByRole("button", { name: nome, exact: true }).click(); }
When("sceglie la categoria {string}", async function (c) { await scegliCategoria(await this.p(), c); });
Given("ha scelto la categoria {string} e il tipo {string}", async function (c, t) { const p = await this.p(); await scegliCategoria(p, c); await scegliTipo(p, t); });
When("sceglie il colore {string}", async function (c) { await scegliColore(await this.p(), c); });
Given("ha scritto il nome {string}", async function (n) { await (await this.p()).locator("#nNome").fill(n); });
When("scrive il nome {string}", async function (n) { const i = (await this.p()).locator("#nNome"); await i.clear(); await i.pressSequentially(n); });

async function premuti(box) { return box.locator("[aria-pressed=true]").evaluateAll(l => l.map(b => b.dataset.v || b.textContent.trim())); }
async function testiChip(box) { return box.locator("button").evaluateAll(l => l.map(b => b.textContent.trim())); }

Given("ha compilato la scheda così:", async function (tabella) {
  const p = await this.p(), d = tabella.rowsHash();
  if (d.categoria) await scegliCategoria(p, d.categoria);
  if (d.tipo) await scegliTipo(p, d.tipo);
  if (d.colore) await scegliColore(p, d.colore);
  if (d.nome) await p.locator("#nNome").fill(d.nome);
  if (d.occasioni) {
    const volute = d.occasioni === "nessuna" ? [] : A.lista(d.occasioni).map(x => x.toLowerCase());
    for (const b of await p.locator("#nOcc [data-v]").all()) {
      const v = await b.getAttribute("data-v"), on = await b.getAttribute("aria-pressed") === "true";
      if (on !== volute.includes(v)) await b.click();
    }
  }
  if (d.pesante && /^(sì|si)$/i.test(d.pesante)) await p.locator("#nCaldo").check();
});

Then("nessuna categoria è scelta", async function () {
  const sc = await premuti((await this.p()).locator("#nCat"));
  A.assert(sc.length === 0, "C'è già una categoria scelta: " + sc.join(", "));
});
Then("la categoria scelta è {string}", async function (nome) {
  const p = await this.p();
  const sc = await p.locator("#nCat [aria-pressed=true]").allTextContents();
  A.assert(sc.length === 1 && sc[0].trim() === nome, "Categoria scelta: «" + sc.join(", ") + "» invece di «" + nome + "»");
});
Then("le categorie proposte sono {string}", async function (attese) {
  const p = await this.p(); await p.locator("#nCat").waitFor();
  const c = await testiChip(p.locator("#nCat"));
  A.assert(c.join(", ") === A.lista(attese).join(", "), "Categorie: «" + c.join(", ") + "» invece di «" + attese + "»");
});
Then("i tipi proposti sono {string}", async function (attesi) {
  const t = await testiChip((await this.p()).locator("#nTipo"));
  A.assert(t.join(", ") === A.lista(attesi).join(", "), "Tipi: «" + t.join(", ") + "» invece di «" + attesi + "»");
});
Then("il tipo scelto è {string}", async function (nome) {
  const t = await (await this.p()).locator("#nTipo [aria-pressed=true]").allTextContents();
  A.assert(t.length === 1 && t[0].trim() === nome, "Tipo scelto: «" + t.join(", ") + "» invece di «" + nome + "»");
});
Then("il colore scelto è {string}", async function (nome) {
  const p = await this.p();
  await p.waitForFunction(n => { const b = document.querySelector("#nCol [aria-pressed=true]"); return b && b.dataset.v === n; }, nome, { timeout: A.ATTESA })
    .catch(async () => { throw new Error("Colore scelto: «" + (await premuti(p.locator("#nCol"))).join(", ") + "» invece di «" + nome + "»"); });
});
Then("il nome del capo è {string}", async function (nome) {
  const v = await (await this.p()).locator("#nNome").inputValue();
  A.assert(v === nome, "Il nome è «" + v + "» invece di «" + nome + "»");
});
Then("il nome del capo ha {int} caratteri", async function (n) {
  const v = await (await this.p()).locator("#nNome").inputValue();
  A.assert(v.length === n, "Il nome ha " + v.length + " caratteri («" + v + "») invece di " + n);
});
Then("le occasioni scelte sono {string}", async function (attese) {
  const o = await (await this.p()).locator("#nOcc [aria-pressed=true]").allTextContents();
  const a = A.lista(attese);
  A.assert(o.length === a.length && a.every(x => o.includes(x)), "Occasioni scelte: «" + o.join(", ") + "» invece di «" + attese + "»");
});
Then("lo stile scelto è {string}", async function (s) {
  const o = await (await this.p()).locator("#nSti [aria-pressed=true]").allTextContents();
  A.assert(o.length === 1 && o[0] === s, "Stile scelto: «" + o.join(", ") + "» invece di «" + s + "»");
});

/* ---------- capi nel telefono ---------- */
Then("nel telefono non c'è nessun capo mio", async function () {
  const p = await this.p(); await p.waitForTimeout(300);
  const c = await A.capiNelTelefono(p);
  A.assert(c.length === 0, "Nel telefono ci sono " + c.length + " capi: " + c.map(x => x.nome).join(", "));
});
Then("nel telefono restano solo i capi {string}", async function (nomi) {
  const p = await this.p(), attesi = A.lista(nomi).sort();
  let c = [];
  for (let i = 0; i < 30; i++) {
    c = (await A.capiNelTelefono(p)).map(x => x.nome).sort();
    if (JSON.stringify(c) === JSON.stringify(attesi)) return;
    await p.waitForTimeout(100);
  }
  throw new Error("Nel telefono ci sono i capi «" + c.join(", ") + "» invece di «" + attesi.join(", ") + "»");
});
async function capoNelTelefono(p, nome) {
  for (let i = 0; i < 30; i++) {
    const c = (await A.capiNelTelefono(p)).find(x => x.nome === nome);
    if (c) return c;
    await p.waitForTimeout(100);
  }
  const tutti = await A.capiNelTelefono(p);
  throw new Error("Nel telefono non c'è il capo «" + nome + "». Ci sono: " + (tutti.map(x => x.nome).join(", ") || "nessuno"));
}
Then("il capo {string} nel telefono è segnato {string}", async function (nome, cosa) {
  A.assert(cosa === "da inverno", "Segno sconosciuto: " + cosa);
  const c = await capoNelTelefono(await this.p(), nome);
  A.assert(c.caldo === true, "Il capo «" + nome + "» non è segnato da inverno");
});
Then("il capo {string} nel telefono ha una foto", async function (nome) {
  const c = await capoNelTelefono(await this.p(), nome);
  A.assert(c.foto && c.foto.byte > 0, "Il capo «" + nome + "» è salvato senza foto");
});
Then("il capo {string} nel telefono ha una foto con il lato lungo di al massimo {int} pixel", async function (nome, max) {
  const c = await capoNelTelefono(await this.p(), nome);
  A.assert(c.foto && c.foto.larghezza, "Il capo «" + nome + "» è salvato senza foto leggibile");
  const lato = Math.max(c.foto.larghezza, c.foto.altezza);
  A.assert(lato <= max, "La foto salvata è " + c.foto.larghezza + " × " + c.foto.altezza + " pixel: il lato lungo è " + lato + " (più di " + max + ")");
});

/* ---------- armadio: elenco, filtri, dettaglio ---------- */
const capiInGriglia = p => p.locator("main .grid .item b").allTextContents();
Then("vede il capo {string}", async function (nome) {
  const p = await this.p();
  await p.locator("main .grid .item b").filter({ hasText: nome }).first().waitFor()
    .catch(async () => { throw new Error("Nell'armadio non vedo «" + nome + "». Ci sono: " + (await capiInGriglia(p)).join(", ")); });
  const nomi = await capiInGriglia(p);
  A.assert(nomi.includes(nome), "Nell'armadio non c'è un capo che si chiama esattamente «" + nome + "». Ci sono: " + nomi.join(", "));
});
Then("non vede il capo {string}", async function (nome) {
  const p = await this.p(); await p.waitForTimeout(200);
  const nomi = await capiInGriglia(p);
  A.assert(!nomi.includes(nome), "Nell'armadio c'è ancora «" + nome + "»");
});
Then("dopo aver ricaricato la pagina, nell'armadio c'è ancora {string}", async function (nome) {
  const p = await this.p();
  await p.reload(); await p.locator(".benvenuto, main").first().waitFor();
  await vaiA(p, "Armadio");
  const nomi = await capiInGriglia(p);
  A.assert(nomi.includes(nome), "Dopo aver ricaricato, nell'armadio non c'è «" + nome + "». Ci sono: " + nomi.join(", "));
});
When("tocca il filtro {string}", async function (f) {
  await (await this.p()).getByRole("group", { name: "Categorie" }).getByRole("button", { name: f, exact: true }).click();
});
Then("vede solo i capi {string}", async function (nomi) {
  const p = await this.p();
  const c = (await capiInGriglia(p)).sort(), a = A.lista(nomi).sort();
  A.assert(JSON.stringify(c) === JSON.stringify(a), "Vedo i capi «" + c.join(", ") + "» invece di «" + a.join(", ") + "»");
});
async function apriCapo(nome) {
  const p = await this.p();
  await p.locator("main .grid .item", { has: p.locator("b", { hasText: nome }) }).first().click();
  await p.locator(".velo").waitFor();
}
When("tocca il capo {string}", apriCapo);
Given("ha aperto il dettaglio di {string}", apriCapo);
Then("il dettaglio mostra:", async function (tabella) {
  const p = await this.p();
  const testo = (await p.locator(".velo .foglio").innerText()).replace(/\s+/g, " ");
  for (const [t] of tabella.raw()) A.assert(testo.includes(t.trim()), "Nel dettaglio non c'è «" + t.trim() + "». C'è: «" + testo + "»");
});
Then("nel dettaglio di {string} si legge {string}", async function (nome, t) {
  await apriCapo.call(this, nome);
  const testo = (await (await this.p()).locator(".velo .foglio").innerText()).replace(/\s+/g, " ");
  A.assert(testo.includes(t), "Nel dettaglio di «" + nome + "» non c'è «" + t + "». C'è: «" + testo + "»");
});

/* ---------- outfit: quali capi ci sono (usati anche dalle batterie outfit e valigia) ---------- */
const outfitDelGiorno = p => p.locator("section.card", { has: p.getByText("Outfit del giorno", { exact: true }) });
async function capiOutfitDelGiorno(p) {
  await outfitDelGiorno(p).locator(".look").waitFor();
  return A.capiIn(outfitDelGiorno(p).locator(".look"));
}
Then("l'outfit del giorno non contiene {string}", async function (nomi) {
  const c = await capiOutfitDelGiorno(await this.p());
  const dentro = A.lista(nomi).filter(n => c.includes(n));
  A.assert(!dentro.length, "L'outfit del giorno contiene " + dentro.join(", ") + " (capi: " + c.join(", ") + ")");
});
Then("l'outfit del giorno contiene {string}", async function (nomi) {
  const c = await capiOutfitDelGiorno(await this.p());
  const mancano = A.lista(nomi).filter(n => !c.includes(n));
  A.assert(!mancano.length, "Nell'outfit del giorno mancano " + mancano.join(", ") + " (capi: " + c.join(", ") + ")");
});
Then("l'outfit del giorno contiene uno tra {string}", async function (nomi) {
  const c = await capiOutfitDelGiorno(await this.p());
  A.assert(A.lista(nomi).some(n => c.includes(n)), "L'outfit del giorno non contiene nessuno tra " + nomi + " (capi: " + c.join(", ") + ")");
});
Then("l'outfit del giorno ha almeno {int} capi", async function (n) {
  const c = await capiOutfitDelGiorno(await this.p());
  A.assert(c.length >= n, "L'outfit del giorno ha " + c.length + " capi: " + c.join(", "));
});
Given("si ricorda l'outfit del giorno", async function () { this.outfitPrima = await capiOutfitDelGiorno(await this.p()); });
Then("l'outfit del giorno è diverso da prima", async function () {
  const c = await capiOutfitDelGiorno(await this.p());
  A.assert(c.join(",") !== this.outfitPrima.join(","), "L'outfit del giorno è uguale a prima: " + c.join(", "));
});
Then("il perché dell'outfit del giorno contiene {string}", async function (t) {
  const p = await this.p();
  const righe = await outfitDelGiorno(p).locator(".why li").allTextContents();
  A.assert(righe.some(r => r.includes(t)), "Il perché dell'outfit non contiene «" + t + "». Dice: " + righe.map(r => "«" + r + "»").join(" "));
});

const proposte = p => p.locator("main section.card", { has: p.locator("h3", { hasText: /^Proposta \d+$/ }) });
When("sceglie l'occasione {string}", async function (o) { await (await this.p()).getByRole("group", { name: "Occasione" }).getByRole("button", { name: o, exact: true }).click(); });
Given("ha scelto l'occasione {string}", async function (o) { await (await this.p()).getByRole("group", { name: "Occasione" }).getByRole("button", { name: o, exact: true }).click(); });
When("sceglie lo stile {string}", async function (s) { await (await this.p()).getByRole("group", { name: "Stile" }).getByRole("button", { name: s, exact: true }).click(); });
Then("c'è almeno una proposta", async function () {
  const n = await proposte(await this.p()).count(); A.assert(n >= 1, "Non c'è nessuna proposta");
});
Then("nessuna proposta contiene {string}", async function (nomi) {
  const p = await this.p(), vietati = A.lista(nomi);
  for (const s of await proposte(p).all()) {
    const c = await A.capiIn(s.locator(".look"));
    const dentro = vietati.filter(n => c.includes(n));
    A.assert(!dentro.length, "Una proposta contiene " + dentro.join(", ") + " (capi: " + c.join(", ") + ")");
  }
});
Then("vede da {int} a {int} proposte", async function (min, max) {
  const n = await proposte(await this.p()).count();
  A.assert(n >= min && n <= max, "Vedo " + n + " proposte (attese da " + min + " a " + max + ")");
});
Then("ogni proposta dice {string}", async function (t) {
  for (const s of await proposte(await this.p()).all()) {
    const righe = await s.locator(".why li").allTextContents();
    A.assert(righe.some(r => r.includes(t)), "Una proposta non dice «" + t + "»: " + righe.join(" | "));
  }
});
Then("la prima proposta contiene uno tra {string}", async function (nomi) {
  const c = await A.capiIn(proposte(await this.p()).first().locator(".look"));
  A.assert(A.lista(nomi).some(n => c.includes(n)), "La prima proposta non contiene nessuno tra " + nomi + " (capi: " + c.join(", ") + ")");
});
Then("le scelte {string} e {string} sono evidenziate", async function (o, s) {
  const p = await this.p();
  for (const [g, n] of [["Occasione", o], ["Stile", s]]) {
    const b = p.getByRole("group", { name: g }).getByRole("button", { name: n, exact: true });
    A.assert(await b.getAttribute("aria-pressed") === "true", "«" + n + "» non è evidenziata");
  }
});
Then("la riga del meteo dice {string} e il numero di proposte", async function (inizio) {
  const p = await this.p();
  const riga = (await p.locator("main p.muted", { hasText: /propost[ae]/ }).first().textContent()).trim();
  const n = await proposte(p).count();
  A.assert(riga.includes(inizio + " · "), "La riga dice «" + riga + "»: manca «" + inizio + "»");
  A.assert(/\d+ propost[ae]/.test(riga), "La riga non dice il numero di proposte: «" + riga + "»");
  A.assert(+/(\d+) propost/.exec(riga)[1] >= n, "La riga dice «" + riga + "» ma si vedono " + n + " proposte");
});

/* ---------- valigia ---------- */
Given("ha scelto {int} giorni", async function (n) { await (await this.p()).locator("#giorni").selectOption(String(n)); });
Given("ha scritto la destinazione {string}", async function (d) { await (await this.p()).locator("#dove").fill(d); });
const giorni = p => p.locator("#valigia .day");
async function aspettaValigia(p) {
  await p.waitForFunction(() => { const v = document.querySelector("#valigia"); return v && v.textContent && !/Guardo le previsioni/.test(v.textContent); }, null, { timeout: A.ATTESA });
}
Then("la valigia ha {int} giorni", async function (n) {
  const p = await this.p(); await aspettaValigia(p);
  const k = await giorni(p).count(); A.assert(k === n, "La valigia ha " + k + " giorni invece di " + n);
});
Then("la valigia ha {int} giorni a {int}°", async function (n, g) {
  const p = await this.p(); await aspettaValigia(p);
  const testi = await giorni(p).locator("b").allTextContents();
  A.assert(testi.length === n, "La valigia ha " + testi.length + " giorni invece di " + n);
  testi.forEach(t => A.assert(t.includes(g + "°"), "Un giorno non è a " + g + "°: «" + t + "»"));
});
Then("nessun giorno della valigia contiene {string}", async function (nomi) {
  const p = await this.p(); await aspettaValigia(p);
  const c = await A.capiIn(p.locator("#valigia"));
  const dentro = A.lista(nomi).filter(n => c.includes(n));
  A.assert(!dentro.length, "In valigia ci sono " + dentro.join(", "));
});

module.exports = { apriFoglio, capiOutfitDelGiorno, proposte, aspettaValigia, capoNelTelefono, scegliCategoria, scegliColore };
