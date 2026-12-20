// Passi della batteria 🤖 AI: foto di un capo, video dell'armadio, look di oggi, selfie e foto intera.
// L'AI vera dell'app gira nel browser della prova; foto dei capi e video sono sintetici (aiuti.js).
"use strict";
const { Given, When, Then } = require("@cucumber/cucumber");
const A = require("./aiuti.js");
const { vaiA } = require("./comuni.steps.js");
const { apriFoglio } = require("./armadio.steps.js");

/* ---------- scelta del file ---------- */
Then(/^si apre la scelta di un file di tipo "([^"]+)" (con la fotocamera posteriore|senza fotocamera)$/, async function (tipo, come) {
  const scelta = await this.sceltaFile;
  A.assert(scelta, "Non si è aperta nessuna scelta di file");
  const el = scelta.element();
  const accept = await el.getAttribute("accept"), capture = await el.getAttribute("capture");
  A.assert(accept === tipo, "La scelta accetta «" + accept + "» invece di «" + tipo + "»");
  if (come === "senza fotocamera") A.assert(capture === null, "La scelta apre la fotocamera («" + capture + "»)");
  else A.assert(capture === "environment", "La fotocamera non è quella posteriore (capture=«" + capture + "»)");
});

/* ---------- foto di un capo ---------- */
async function fotoMaglietta(mondo, colore, w, h, forma) {
  const p = await mondo.p();
  A.assert(A.COLORI[colore], "Colore sconosciuto: " + colore);
  const file = await A.fotoCapo(p, A.COLORI[colore], w, h, forma);
  await apriFoglio(p);
  await A.scegliFile(p, p.locator(".velo .opz", { hasText: "Scegli dalla galleria" }), file);
  await p.locator("#nAnteprima").waitFor();
}
When("sceglie dalla galleria la foto di una maglietta {string}", async function (c) { await fotoMaglietta(this, c); });
When("sceglie dalla galleria la foto di un quadrato {string}", async function (c) { await fotoMaglietta(this, c, 600, 600, "quadrato"); });
Given("ha scelto dalla galleria la foto di una maglietta {string}", async function (c) { await vaiA(await this.p(), "Oggi"); await fotoMaglietta(this, c); });
Given("ha scelto dalla galleria la foto di una maglietta {string} grande {int} × {int} pixel", async function (c, w, h) {
  await vaiA(await this.p(), "Oggi"); await fotoMaglietta(this, c, w, h);
});
async function fineAnalisiFoto(p) {
  await p.waitForFunction(() => { const s = document.querySelector("#nStato"), b = document.querySelector("#nSalva");
    return s && !/Analizzo la foto/.test(s.textContent) && b && !b.disabled; }, null, { timeout: A.ATTESA_AI });
}
Given("l'analisi della foto è finita", async function () { await fineAnalisiFoto(await this.p()); });
Given("i file dell'AI non si possono scaricare", function () { this.aiBloccata = true; });

Then("durante l'analisi ha visto {string}", async function (testo) {
  await A.avviso(await this.p(), this, testo, A.ATTESA_AI);
});
Then("durante l'analisi ha visto in ordine {string}", async function (attesi) {
  const p = await this.p(), l = A.lista(attesi);
  await A.avviso(p, this, l[l.length - 1], A.ATTESA_AI);
  const visti = await A.messaggi(p, this);
  const pos = l.map(t => visti.findIndex(v => v.includes(t)));
  A.assert(pos.every(i => i >= 0) && pos.every((x, i) => !i || x > pos[i - 1]), "Messaggi visti: " + visti.map(v => "«" + v + "»").join(", "));
});
async function statoFinale(p, sel, testo, attesa) {
  try {
    await p.waitForFunction(({ sel, testo }) => { const s = document.querySelector(sel); return s && s.textContent.replace(/\s+/g, " ").includes(testo); }, { sel, testo }, { timeout: attesa || A.ATTESA_AI });
  } catch (e) {
    const t = await p.locator(sel).textContent().catch(() => "(nessun messaggio)");
    throw new Error("Alla fine dell'analisi il messaggio dice «" + (t || "").replace(/\s+/g, " ").trim() + "» invece di «" + testo + "»");
  }
}
Then("alla fine dell'analisi vede {string}", async function (t) { await statoFinale(await this.p(), "#nStato", t); });
Then("alla fine dell'analisi del video vede {string}", async function (t) { await statoFinale(await this.p(), "#vStato", t); });
Then("alla fine dell'analisi del look vede {string}", async function (t) { await statoFinale(await this.p(), "#lStato", t); });
Then("alla fine dell'analisi del profilo vede {string}", async function (t) { await statoFinale(await this.p(), "#pStato", t); });
Then("l'anteprima mostra {string}", async function (alt) {
  await (await this.p()).locator("#nAnteprima img[alt=\"" + alt + "\"]").waitFor();
});

/* ---------- video dell'armadio ---------- */
async function consigliVideo(p) {
  await vaiA(p, "Oggi"); await apriFoglio(p);
  await p.locator(".velo .opz", { hasText: "Scansiona l'armadio con un video" }).click();
  await p.getByRole("button", { name: "Scegli un video dalla galleria" }).waitFor();
}
Given("ha aperto i consigli del video dell'armadio", async function () { await consigliVideo(await this.p()); });
async function scegliVideo(p, tipo) {
  const file = await A.video(p, tipo);     // si prepara prima di toccare (la prima volta ci vogliono alcuni secondi)
  await A.scegliFile(p, p.getByRole("button", { name: "Scegli un video dalla galleria" }), file);
}
When("sceglie dalla galleria il video {string}", async function (tipo) { await scegliVideo(await this.p(), tipo); });
Given("ha scansionato il video {string}", async function (tipo) {
  const p = await this.p(); await consigliVideo(p); await scegliVideo(p, tipo);
  await p.locator("#vSalva").waitFor({ timeout: A.ATTESA_AI });
});
const righe = p => p.locator("#vLista > [data-i]");
async function leggiRighe(p) {
  await p.locator("#vSalva").waitFor({ timeout: A.ATTESA_AI });
  return righe(p).evaluateAll(l => l.map(r => {
    const s = r.querySelector("select");
    return { tipo: s.options[s.selectedIndex] ? s.options[s.selectedIndex].text : "", colore: r.querySelector(".row.small").textContent.trim(),
      spunta: r.querySelector("input[type=checkbox]").checked, stato: (r.querySelector(".stato-capo") || {}).textContent || "" };
  }));
}
Then("i capi trovati sono:", async function (tabella) {
  const r = await leggiRighe(await this.p()), a = tabella.hashes();
  const visti = r.map(x => x.tipo + " " + x.colore + (x.spunta ? " ✓" : "")).join(" | ");
  A.assert(r.length === a.length, "L'app ha trovato " + r.length + " capi: " + visti);
  a.forEach((x, i) => A.assert(r[i].tipo === x.tipo && r[i].colore === x.colore && r[i].spunta === /^(sì|si)$/i.test(x.spunta),
    "Capo " + (i + 1) + " atteso «" + x.tipo + " " + x.colore + "», trovati: " + visti));
});
Then("i pezzi trovati sono:", async function (tabella) {
  const r = await leggiRighe(await this.p()), a = tabella.hashes();
  const visti = r.map(x => x.tipo + " → " + x.stato.trim()).join(" | ");
  A.assert(r.length === a.length, "L'app ha trovato " + r.length + " pezzi: " + visti);
  a.forEach((x, i) => A.assert(r[i].tipo === x.tipo && r[i].stato.includes(x.stato), "Pezzo " + (i + 1) + " atteso «" + x.tipo + " → " + x.stato + "», trovati: " + visti));
});
Then("il pezzo {string} dice {string}", async function (tipo, stato) {
  const p = await this.p(); let r = [];
  for (let i = 0; i < 30; i++) {
    r = await leggiRighe(p);
    const x = r.find(y => y.tipo === tipo);
    if (x && x.stato.includes(stato)) return;
    await p.waitForTimeout(100);
  }
  throw new Error("Il pezzo «" + tipo + "» non dice «" + stato + "»: " + r.map(x => x.tipo + " → " + x.stato.trim()).join(" | "));
});
Then("il pulsante per salvare dice {string}", async function (t) {
  const p = await this.p(); await p.locator("#vSalva").waitFor({ timeout: A.ATTESA_AI });
  const v = (await p.locator("#vSalva").textContent()).trim();
  A.assert(v === t, "Il pulsante dice «" + v + "» invece di «" + t + "»");
});
Then(/^il pulsante per salvare è (attivo|disattivato)$/, async function (stato) {
  const dis = await (await this.p()).locator("#vSalva").isDisabled();
  A.assert(dis === (stato === "disattivato"), "Il pulsante è " + (dis ? "disattivato" : "attivo"));
});
When("toglie la spunta a {int} capi", async function (n) {
  const p = await this.p();
  for (let i = 0; i < n; i++) await righe(p).nth(i).locator("input[type=checkbox]").uncheck();
});
Given("per il capo {int} ha scelto il tipo {string}", async function (n, tipo) {
  await righe(await this.p()).nth(n - 1).locator("select").selectOption({ label: tipo });
});
Then("ogni capo nel telefono ha le occasioni {string}, lo stile {string} e una foto", async function (occ, stile) {
  const c = await A.capiNelTelefono(await this.p());
  A.assert(c.length, "Nel telefono non c'è nessun capo");
  c.forEach(x => {
    A.assert(x.occ.join(", ") === occ, "«" + x.nome + "» ha le occasioni «" + x.occ.join(", ") + "»");
    A.assert(x.stili.join(", ") === stile, "«" + x.nome + "» ha lo stile «" + x.stili.join(", ") + "»");
    A.assert(x.foto && x.foto.byte > 0 && /^image\//.test(x.foto.tipo), "«" + x.nome + "» non ha una foto");
  });
});
Then("nel telefono non è stato salvato nessun video", async function () {
  const p = await this.p();
  const c = await A.capiNelTelefono(p);
  c.forEach(x => A.assert(!x.foto || !/^video\//.test(x.foto.tipo), "«" + x.nome + "» ha salvato un video"));
  const l = await A.locale(p);
  Object.keys(l).forEach(k => A.assert(!/video|webm/i.test(l[k]) && l[k].length < 20000, "In " + k + " c'è qualcosa di sospetto (" + l[k].length + " caratteri)"));
});

/* ---------- look di oggi ---------- */
function fileFoto(p, nome) {
  if (nome === "senza persone") return A.fotoSenzaPersone(p);
  return A.fotoDiProva(nome);
}
async function fotoLook(p, nome) {
  const file = await fileFoto(p, nome);
  await vaiA(p, "Oggi");
  await p.locator("main [data-az=look-foto]").first().click();
  await A.scegliFile(p, p.locator(".velo").getByRole("button", { name: "Scegli dalla galleria" }), file);
}
When("sceglie dalla galleria la foto del look {string}", async function (nome) { await fotoLook(await this.p(), nome); });
Given("ha scelto dalla galleria la foto del look {string}", async function (nome) {
  const p = await this.p(); await fotoLook(p, nome); await p.locator("#vSalva").waitFor({ timeout: A.ATTESA_AI });
});
Given("nell'armadio c'è già una {string} dello stesso colore del sopra della foto {string}", async function (nome, foto) {
  const r = await A.analisiLook(foto);
  const sopra = r.capi.find(c => c.categoria === "top");
  A.assert(sopra, "L'AI non trova il sopra nella foto " + foto);
  const tipo = nome.split(" ")[0];
  const c = A.capoDa({ nome, tipo, colore: sopra.colore, hex: sopra.hex });
  this.aggiungiCapi([c]);
});
Given("oggi ha già segnato con {string} un altro outfit", function (come) {
  A.assert(come === "Lo indosso", "Modo sconosciuto: " + come);
  this.salva("fitmood.look", [{ data: A.isoData(new Date()), ids: ["t1", "b1", "s1"], foto: false }]);
});
Then("nessuna foto salvata è la foto intera della persona", async function () {
  const c = await A.capiNelTelefono(await this.p());
  c.filter(x => x.foto).forEach(x => {
    // la foto intera, rimpicciolita dall'app, sarebbe 640 × 427: i ritagli dei vestiti sono molto più piccoli
    A.assert(x.foto.larghezza * x.foto.altezza < 640 * 427 * 0.5, "«" + x.nome + "» ha una foto di " + x.foto.larghezza + " × " + x.foto.altezza + ": sembra la foto intera");
    A.assert(x.foto.tipo === "image/png", "«" + x.nome + "» non è un ritaglio trasparente (" + x.foto.tipo + ")");
  });
  const l = await A.locale(await this.p());
  Object.keys(l).forEach(k => A.assert(!/data:image|base64/.test(l[k]), "In " + k + " c'è un'immagine"));
});

/* ---------- selfie e foto intera ---------- */
const sezione = (p, titolo) => p.locator("main section.card", { has: p.locator("p.eyebrow", { hasText: new RegExp("^" + titolo + "$") }) });
async function fotoProfilo(p, titolo, nome) {
  const file = await fileFoto(p, nome);
  await A.scegliFile(p, sezione(p, titolo).getByRole("button", { name: "Dalla galleria" }), file);
}
When("sceglie dalla galleria il selfie {string}", async function (nome) { await fotoProfilo(await this.p(), "Armocromia", nome); });
When("sceglie dalla galleria la foto intera {string}", async function (nome) { await fotoProfilo(await this.p(), "Silhouette", nome); });
Then("vede i colori misurati {string}", async function (nomi) {
  const p = await this.p();
  const f = (await sezione(p, "Armocromia").locator(".swatches").first().locator("figure").allTextContents()).map(x => x.trim());
  A.assert(JSON.stringify(f) === JSON.stringify(A.lista(nomi)), "Colori misurati: «" + f.join(", ") + "»");
});
Then("vede le barre {string}", async function (nomi) {
  const p = await this.p();
  const b = sezione(p, "Silhouette").locator("[aria-label='Proporzioni misurate'] > .row");
  await b.first().waitFor();
  const t = await b.evaluateAll(l => l.map(r => r.firstElementChild.textContent.trim()));
  A.assert(JSON.stringify(t) === JSON.stringify(A.lista(nomi)), "Barre: «" + t.join(", ") + "»");
});
async function profilo(p) { return JSON.parse((await A.locale(p))["fitmood.profilo"] || "{}"); }
Then("nel telefono è salvata una stagione calcolata dal selfie", async function () {
  const a = (await profilo(await this.p())).armocromia;
  A.assert(a && ["primavera", "estate", "autunno", "inverno"].includes(a.stagione) && !a.manuale, "Nel telefono l'armocromia è " + JSON.stringify(a));
  A.assert(/^#[0-9A-F]{6}$/i.test(a.pelle || ""), "Manca il colore della pelle misurato");
});
Then("nel telefono non è salvata nessuna foto della persona", async function () {
  const p = await this.p(), l = await A.locale(p);
  Object.keys(l).forEach(k => A.assert(!/data:|base64|blob:/.test(l[k]) && l[k].length < 5000, "In " + k + " c'è qualcosa che sembra una foto (" + l[k].length + " caratteri)"));
  const c = await A.capiNelTelefono(p);
  A.assert(!c.length, "Nell'armadio sono finite delle foto: " + c.map(x => x.nome).join(", "));
});
Then("nel telefono non è salvata nessuna stagione", async function () {
  const a = (await profilo(await this.p())).armocromia;
  A.assert(!a, "Nel telefono c'è una stagione: " + JSON.stringify(a));
});
Then("nel telefono non è salvata nessuna silhouette", async function () {
  const s = (await profilo(await this.p())).silhouette;
  A.assert(!s, "Nel telefono c'è una silhouette: " + JSON.stringify(s));
});
Given("nel telefono c'è una stagione {string} calcolata da un selfie con risultato incerto", function (k) {
  this.profilo({ armocromia: { stagione: k, sottotono: "freddo", contrasto: "medio", sicurezza: "bassa", pelle: "#CC9777", capelli: "#7B7269", occhi: "#584A43" } });
});
