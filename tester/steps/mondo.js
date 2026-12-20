// Il "mondo" di Cucumber: cosa ricorda ogni scenario (i dati preparati nel telefono, il meteo finto, la pagina aperta)
// e gli hook che accendono e spengono sito di prova e browser.
// Ogni scenario parte da un telefono NUOVO: niente capi, niente profilo, niente diario.
"use strict";
const { setWorldConstructor, setDefaultTimeout, BeforeAll, AfterAll, Before, BeforeStep, After } = require("@cucumber/cucumber");
const A = require("./aiuti.js");

setDefaultTimeout((A.VEDI ? 180 : 90) * 1000);   // tetto per un singolo passo (l'AI e il video possono chiedere qualche secondo)

class Mondo {
  constructor() {
    this.semi = { capi: [], locale: {} };          // dati da mettere nel telefono prima di aprire l'app
    this.meteo = { gradi: 20, codice: 0 };          // meteo finto di "adesso"
    this.previsioni = [];                           // previsioni finte dei prossimi giorni (valigia)
    this.rete = "ok";                               // "assente" = Open-Meteo non risponde
    this.aiBloccata = false;                        // true = i modelli dell'AI non si scaricano
    this.posizione = null;                          // posizione data dal telefono (se permessa)
    this.risposta = true;                           // risposta alle finestre di conferma: true = OK, false = Annulla
    this.richiesteMeteo = []; this.esterne = []; this.errori = []; this.dialoghi = []; this.scaricati = [];
    this.ctx = null; this.pagina = null; this.segno = { doc: null, n: 0 };
  }
  /** La pagina dell'app: si apre solo quando serve davvero, così i Given che preparano i dati possono stare in qualsiasi ordine. */
  async p() {
    if (!this.pagina) { const t = await A.apriTelefono(this); this.ctx = t.ctx; this.pagina = t.p; }
    return this.pagina;
  }
  aggiungiCapi(capi) { this.semi.capi.push(...capi); }
  salva(chiave, valore) { this.semi.locale[chiave] = valore; }
  /** Profilo salvato nel telefono (si somma a quello già preparato). */
  profilo(parte) { this.semi.locale["fitmood.profilo"] = Object.assign({}, this.semi.locale["fitmood.profilo"], parte); }
}
setWorldConstructor(Mondo);

BeforeAll(async () => { await A.avvia(); });
AfterAll(async () => { await A.ferma(); });

// prima di ogni azione (When) si segna da dove partono gli avvisi: i Then guardano solo quelli comparsi dopo
BeforeStep(async function ({ pickleStep }) {
  if (pickleStep.type !== "Action" || !this.pagina) return;
  this.segno = await this.pagina.evaluate(() => ({ doc: window.__doc, n: (window.__stati || []).length })).catch(() => ({ doc: null, n: 0 }));
});

// ogni scenario fallisce anche se l'app ha avuto errori JavaScript o ha provato a chiamare siti non previsti
After(async function ({ result }) {
  if (this.ctx) await this.ctx.close().catch(() => {});
  if (result && result.status !== "PASSED") return;
  if (this.errori.length) throw new Error("Errori JavaScript nell'app: " + this.errori.slice(0, 3).join(" | "));
  if (this.esterne.length) throw new Error("Richieste a siti non previsti (bloccate): " + this.esterne.slice(0, 3).join(", "));
});
