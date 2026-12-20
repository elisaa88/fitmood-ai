// Strumenti comuni a tutte le batterie: sito di prova, browser, rete finta (Open-Meteo), dati preparati
// nel telefono (localStorage e IndexedDB), foto e video sintetici disegnati nel browser.
// Le step definition (file *.steps.js) usano solo queste funzioni: se cambia il modo di fare una cosa, si cambia qui.
"use strict";
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");
const server = require("../server.js");

const VEDI = !!process.env.VEDI;                      // --vedi: browser con la finestra e azioni rallentate
const ATTESA = VEDI ? 20000 : 10000;                  // quanto aspettare al massimo che compaia qualcosa
const ATTESA_AI = 60000;                              // l'AI la prima volta prepara i modelli: serve più tempo
const DATI = path.join(__dirname, "..", "dati");

let sito = null, browser = null;
async function avvia() {
  sito = await server.avvia(0);
  browser = await chromium.launch({ headless: !VEDI, slowMo: VEDI ? 250 : 0 });
}
async function ferma() {
  if (browser) await browser.close().catch(() => {});
  if (sito) sito.server.close();
}
function base() { return sito.url; }

function assert(cond, msg) { if (!cond) throw new Error(msg); }

/* ---------- colori: gli stessi 28 colori con nome dell'app ---------- */
const COLORI = {
  bianco: "#F4F3EF", crema: "#E8DCC4", beige: "#CDB58F", sabbia: "#D9C3A8", cammello: "#C19A6B", cuoio: "#8A5A3B", marrone: "#6B4A33",
  cioccolato: "#45301F", grigio: "#9A9A9A", antracite: "#4A4A4A", nero: "#1C1C1C", "blu notte": "#24324A", blu: "#2F55A4", denim: "#4A6A8C",
  azzurro: "#A9C3D9", verde: "#3E8E5A", salvia: "#A3AA97", oliva: "#6B6B3A", senape: "#C9A23F", giallo: "#E8C547", arancione: "#E07B39",
  rosso: "#C0392B", mattone: "#A2472F", bordeaux: "#6E1F2B", rosa: "#E8A8B8", fucsia: "#D63384", viola: "#7B4B94", lilla: "#B9A2D0"
};
// nomi delle categorie come li vede l'utente → chiave usata dall'app
const CATEGORIE = { top: "top", pantaloni: "pantaloni", gonne: "gonne", gonna: "gonne", abiti: "abiti", abito: "abiti", capispalla: "capispalla",
  capospalla: "capispalla", scarpe: "scarpe", accessori: "accessori", accessorio: "accessori", "casa e notte": "casa" };
// tipi come li vede l'utente → [chiave del tipo, categoria]
const TIPI = {
  "t-shirt": ["maglietta", "top"], camicia: ["camicia", "top"], camicetta: ["camicetta", "top"], maglione: ["maglione", "top"], felpa: ["felpa", "top"],
  canotta: ["canotta", "top"], top: ["top", "top"], jeans: ["jeans", "pantaloni"], pantaloni: ["pantaloni", "pantaloni"], shorts: ["shorts", "pantaloni"],
  leggings: ["leggings", "pantaloni"], gonna: ["gonna", "gonne"], abito: ["abito", "abiti"], giacca: ["giacca", "capispalla"], blazer: ["blazer", "capispalla"],
  cappotto: ["cappotto", "capispalla"], cardigan: ["cardigan", "capispalla"], scarpe: ["scarpe", "scarpe"], sneakers: ["sneakers", "scarpe"],
  stivali: ["stivali", "scarpe"], borsa: ["borsa", "accessori"], sciarpa: ["sciarpa", "accessori"], pigiama: ["pigiama", "casa"], vestaglia: ["vestaglia", "casa"]
};
const OCC_BASE = { top: ["tempo libero", "lavoro"], pantaloni: ["tempo libero", "lavoro"], gonne: ["tempo libero", "lavoro", "serata"], abiti: ["serata", "cerimonia"],
  capispalla: ["lavoro", "tempo libero", "serata"], scarpe: ["tempo libero", "lavoro"], accessori: ["lavoro", "tempo libero", "serata"], casa: ["casa"] };
// i 19 capi d'esempio dell'app (nome → id), per preparare diario e preferiti
const ESEMPI = { "T-shirt bianca": "t1", "Camicia azzurra": "t2", "Maglione cammello": "t3", "Blusa nera": "t4", "Felpa grigia": "t5",
  "Jeans dritti": "b1", "Pantaloni sartoriali sabbia": "b2", "Gonna midi salvia": "b3", "Pantaloni neri": "b4", "Leggings neri": "b5",
  "Abito mattone": "d1", "Trench beige": "o1", "Blazer nero": "o2", "Piumino blu notte": "o3", "Sneakers bianche": "s1",
  "Mocassini cioccolato": "s2", "Décolleté nere": "s3", "Borsa in cuoio": "a1", "Foulard senape": "a2" };
const lista = t => String(t || "").split(",").map(x => x.trim()).filter(Boolean);

/** Da una riga di Data Table (nome, tipo, colore, occasioni, stili, pesante) a un capo come lo salva l'app. */
let contaCapi = 0;
function capoDa(riga) {
  const t = TIPI[String(riga.tipo || "").toLowerCase()];
  assert(t, "Tipo di capo sconosciuto nella tabella: «" + riga.tipo + "» (validi: " + Object.keys(TIPI).join(", ") + ")");
  const colore = String(riga.colore || "").toLowerCase();
  assert(COLORI[colore], "Colore sconosciuto nella tabella: «" + riga.colore + "»");
  const n = ++contaCapi;
  return { id: "uprova" + n, nome: riga.nome, cat: t[1], tipo: t[0], hex: riga.hex || COLORI[colore], colore,
    occ: riga.occasioni ? lista(riga.occasioni) : OCC_BASE[t[1]].slice(), stili: riga.stili ? lista(riga.stili) : ["casual"],
    caldo: /^(sì|si|x|vero)$/i.test(riga.pesante || ""), foto: null, creato: 1700000000000 + n };
}

/* ---------- date: "oggi", "ieri", "3 giorni fa" ---------- */
function data(quando) {
  const d = new Date();
  const m = /^(\d+) giorni fa$/.exec(quando);
  if (quando === "ieri") d.setDate(d.getDate() - 1);
  else if (m) d.setDate(d.getDate() - +m[1]);
  else assert(quando === "oggi", "Data non capita: «" + quando + "» (usa: oggi, ieri, N giorni fa)");
  return d;
}
const isoData = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
function dataBella(d) { const s = d.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }); return s.charAt(0).toUpperCase() + s.slice(1); }

/* ---------- rete finta: Open-Meteo non si chiama MAI davvero ---------- */
const CITTA = [
  { name: "Milano", latitude: 45.46427, longitude: 9.18951, admin1: "Lombardia", country: "Italia" },
  { name: "Milano Marittima", latitude: 44.27, longitude: 12.35, admin1: "Emilia-Romagna", country: "Italia" },
  { name: "Milanówek", latitude: 52.12, longitude: 20.67, admin1: "Masovia", country: "Polonia" },
  { name: "Parigi", latitude: 48.85341, longitude: 2.3488, admin1: "Île-de-France", country: "Francia" },
  { name: "Roma", latitude: 41.89193, longitude: 12.51133, admin1: "Lazio", country: "Italia" },
  { name: "Salerno", latitude: 40.6824, longitude: 14.7681, admin1: "Campania", country: "Italia" }
];
function rispostaMeteo(mondo, url) {
  const q = url.searchParams;
  if (url.hostname === "geocoding-api.open-meteo.com") {
    const nome = (q.get("name") || "").toLowerCase(), max = +q.get("count") || 10;
    const trovate = CITTA.filter(c => c.name.toLowerCase().startsWith(nome)).slice(0, max);
    return trovate.length ? { results: trovate, generationtime_ms: 0.1 } : { generationtime_ms: 0.1 };
  }
  const giorni = +q.get("forecast_days") || 1, m = mondo.meteo;
  const prev = Array.from({ length: giorni }, (_, i) => mondo.previsioni[i] || { max: m.gradi + 2 + i, min: m.gradi - 6, codice: m.codice });
  return {
    latitude: +q.get("latitude"), longitude: +q.get("longitude"),
    current: { temperature_2m: m.gradi, weather_code: m.codice },
    daily: { temperature_2m_max: prev.map(p => p.max), temperature_2m_min: prev.map(p => p.min == null ? p.max - 8 : p.min), weather_code: prev.map(p => p.codice) }
  };
}

/* ---------- registro dei messaggi: tutto quello che compare negli spazi "status" (avvisi, analisi in corso…) ---------- */
const REGISTRO = `(() => {
  window.__doc = Math.random().toString(36).slice(2); window.__stati = [];
  const guarda = () => document.querySelectorAll('[role=status]').forEach(e => {
    const t = (e.textContent || '').replace(/\\s+/g, ' ').trim();
    if (t && !e.hidden && window.__stati[window.__stati.length - 1] !== t) window.__stati.push(t);
  });
  new MutationObserver(guarda).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
})();`;

/** Apre un telefono nuovo (contesto pulito: niente dati salvati) e la pagina dell'app. */
async function apriTelefono(mondo) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    locale: "it-IT", timezoneId: "Europe/Rome", acceptDownloads: true,
    geolocation: mondo.posizione || undefined, permissions: mondo.posizione ? ["geolocation"] : []
  });
  const radice = base();
  // tutto quello che non è il sito di prova passa da qui: Open-Meteo è finto, il resto è bloccato e segnalato
  await ctx.route(u => !u.href.startsWith(radice), async route => {
    const url = new URL(route.request().url());
    if (/(^|\.)open-meteo\.com$/.test(url.hostname)) {
      mondo.richiesteMeteo.push(url.href);
      if (mondo.rete === "assente") return route.abort("internetdisconnected");
      return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(rispostaMeteo(mondo, url)) });
    }
    mondo.esterne.push(url.href);
    return route.abort("blockedbyclient");
  });
  if (mondo.aiBloccata) await ctx.route(radice + "ai/**", r => r.abort("internetdisconnected"));
  await ctx.addInitScript(REGISTRO);
  const p = await ctx.newPage();
  p.setDefaultTimeout(ATTESA);
  p.on("pageerror", e => mondo.errori.push(String(e && e.message || e)));
  p.on("console", m => { if (m.type() === "error" && !/^(INFO|W\d{4}|I\d{4}|E\d{4})|TensorFlow|XNNPACK|Failed to load resource/.test(m.text())) mondo.errori.push(m.text()); });
  p.on("download", d => mondo.scaricati.push(d));
  p.on("dialog", d => { mondo.dialoghi.push(d.message()); return mondo.risposta === false ? d.dismiss() : d.accept(); });
  // dati preparati nel telefono prima di aprire l'app (su una pagina dello stesso sito che non avvia l'app)
  if (mondo.semi.capi.length || Object.keys(mondo.semi.locale).length) {
    await p.goto(radice + "fonts/LICENSE-Manrope.txt");
    await p.evaluate(semina, { capi: mondo.semi.capi, locale: mondo.semi.locale });
  }
  await p.goto(radice);
  await p.locator(".benvenuto, main").first().waitFor();
  return { ctx, p };
}
// gira DENTRO il browser: scrive localStorage e IndexedDB come farebbe l'app
async function semina({ capi, locale }) {
  for (const k of Object.keys(locale)) localStorage.setItem(k, JSON.stringify(locale[k]));
  if (!capi.length) return;
  const db = await new Promise((ok, ko) => {
    const r = indexedDB.open("fitmood", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("capi", { keyPath: "id" });
    r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
  });
  const conFoto = await Promise.all(capi.map(async c => {
    if (typeof c.foto !== "string") return c;
    return { ...c, foto: await (await fetch(c.foto)).blob() };
  }));
  await new Promise((ok, ko) => {
    const tx = db.transaction("capi", "readwrite");
    conFoto.forEach(c => tx.objectStore("capi").put(c));
    tx.oncomplete = ok; tx.onerror = () => ko(tx.error);
  });
  db.close();
}

/** Legge i capi salvati nell'IndexedDB del telefono (con le misure delle foto). */
async function capiNelTelefono(p) {
  return p.evaluate(async () => {
    const dbs = indexedDB.databases ? await indexedDB.databases() : [{ name: "fitmood" }];
    if (!dbs.some(d => d.name === "fitmood")) return [];
    const db = await new Promise((ok, ko) => { const r = indexedDB.open("fitmood", 1); r.onupgradeneeded = () => r.result.createObjectStore("capi", { keyPath: "id" }); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
    const tutti = await new Promise((ok, ko) => { const r = db.transaction("capi").objectStore("capi").getAll(); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
    db.close();
    return Promise.all(tutti.map(async c => {
      const x = { ...c, foto: null };
      if (c.foto instanceof Blob) {
        x.foto = { tipo: c.foto.type, byte: c.foto.size };
        try { const b = await createImageBitmap(c.foto); x.foto.larghezza = b.width; x.foto.altezza = b.height; b.close(); } catch (e) {}
      }
      return x;
    }));
  });
}
async function locale(p) {
  return p.evaluate(() => { const o = {}; Object.keys(localStorage).forEach(k => { o[k] = localStorage.getItem(k); }); return o; });
}

/* ---------- attese e controlli ---------- */
async function vedo(p, testo, ms) {
  try { await p.getByText(testo).filter({ visible: true }).first().waitFor({ state: "visible", timeout: ms || ATTESA }); }
  catch (e) { throw new Error("Non vedo «" + testo + "» sullo schermo. Testo visibile: «" + (await testoVisibile(p)).slice(0, 400) + "»"); }
}
async function nonVedo(p, testo) {
  await p.waitForTimeout(150);
  const n = await p.getByText(testo).filter({ visible: true }).count();
  assert(n === 0, "«" + testo + "» compare " + n + (n === 1 ? " volta" : " volte") + ", ma non dovrebbe esserci");
}
async function testoVisibile(p) {
  return p.evaluate(() => (document.querySelector(".velo .foglio") || document.body).innerText.replace(/\s+/g, " ").trim()).catch(() => "");
}
/** Messaggi comparsi negli spazi "status" (avvisi in basso, analisi in corso) dall'inizio dell'azione (When). */
async function messaggi(p, mondo) {
  const r = await p.evaluate(() => ({ doc: window.__doc, stati: window.__stati || [] }));
  return r.doc === mondo.segno.doc ? r.stati.slice(mondo.segno.n) : r.stati;
}
async function avviso(p, mondo, testo, ms) {
  const fine = Date.now() + (ms || ATTESA);
  let visti = [];
  while (Date.now() < fine) {
    visti = await messaggi(p, mondo).catch(() => visti);
    if (visti.some(t => t.includes(testo))) return;
    await p.waitForTimeout(100);
  }
  throw new Error("Non è comparso l'avviso «" + testo + "». Avvisi comparsi: " + (visti.length ? visti.map(t => "«" + t + "»").join(", ") : "nessuno"));
}
/** Nomi dei capi disegnati in una zona (ogni capo ha la sua immagine con il nome come testo alternativo). */
async function capiIn(locator) {
  return locator.locator("svg[aria-label], img[alt]").evaluateAll(l => l.map(e => e.getAttribute("aria-label") || e.getAttribute("alt")).filter(Boolean));
}

/* ---------- foto e video sintetici (disegnati nel browser, nessuna foto vera) ---------- */
// la sagoma di una maglietta (la stessa dei disegni dell'app) di un colore, al centro, su fondo chiaro
// forma "quadrato": un quadrato colorato, che l'AI non riconosce come vestito
async function fotoCapo(p, hex, larghezza = 600, altezza = 600, forma = "maglietta") {
  const b64 = await p.evaluate(({ hex, w, h, forma }) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d");
    x.fillStyle = "#F4F1EA"; x.fillRect(0, 0, w, h);
    const s = Math.min(w, h), ox = (w - s) / 2, oy = (h - s) / 2;
    x.fillStyle = hex;
    if (forma === "quadrato") { x.fillRect(ox + s * 0.25, oy + s * 0.25, s * 0.5, s * 0.5); return c.toDataURL("image/jpeg", 0.92).split(",")[1]; }
    x.beginPath();
    [[30, 18], [42, 12], [58, 12], [70, 18], [85, 33], [74, 43], [68, 37], [68, 87], [32, 87], [32, 37], [26, 43], [15, 33]]
      .forEach(([a, b], i) => { const X = ox + a * s / 100, Y = oy + b * s / 100; if (i) x.lineTo(X, Y); else x.moveTo(X, Y); });
    x.closePath(); x.fill();
    return c.toDataURL("image/jpeg", 0.92).split(",")[1];
  }, { hex, w: larghezza, h: altezza, forma });
  return { name: "capo.jpg", mimeType: "image/jpeg", buffer: Buffer.from(b64, "base64") };
}
// un'immagine senza persone né vestiti: strisce colorate
async function fotoSenzaPersone(p) {
  const b64 = await p.evaluate(() => {
    const c = document.createElement("canvas"); c.width = 640; c.height = 480; const x = c.getContext("2d");
    ["#A3AA97", "#D9C3A8", "#F7F4EE", "#181818"].forEach((col, i) => { x.fillStyle = col; x.fillRect(0, i * 120, 640, 120); });
    return c.toDataURL("image/jpeg", 0.9).split(",")[1];
  });
  return { name: "paesaggio.jpg", mimeType: "image/jpeg", buffer: Buffer.from(b64, "base64") };
}
function fotoDiProva(nome) {
  return { name: nome, mimeType: "image/jpeg", buffer: fs.readFileSync(path.join(DATI, nome)) };
}
// video sintetici: si registrano una volta sola per giro di prove (ci vogliono alcuni secondi) e si riusano
const VIDEO = {};
const PIANI = {
  // ogni capo resta fermo ~1,8 s; tra un capo e l'altro immagini che cambiano; il rosso torna alla fine (non va contato due volte)
  "tre inquadrature": [["#C0392B", 1800], ["rumore", 500], ["#A9C3D9", 1800], ["rumore", 500], ["#C0392B", 1800]],
  "corto": [["#C0392B", 700]],
  "senza inquadrature ferme": [["rumore", 2600]]
};
async function video(p, tipo) {
  if (tipo === "illeggibile") return { name: "rotto.webm", mimeType: "video/webm", buffer: Buffer.from(Array.from({ length: 6000 }, (_, i) => (i * 7919) % 251)) };
  assert(PIANI[tipo], "Video sconosciuto: «" + tipo + "» (validi: " + Object.keys(PIANI).concat("illeggibile").join(", ") + ")");
  if (!VIDEO[tipo]) {
    const b64 = await p.evaluate(async piano => {
      const w = 480, h = 480, c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d");
      let seme = 7; const caso = () => { seme = (seme * 16807) % 2147483647; return seme / 2147483647; };
      const disegna = col => {
        if (col === "rumore") { for (let i = 0; i < 40; i++) { x.fillStyle = "hsl(" + Math.floor(caso() * 360) + ",70%,50%)"; x.fillRect(caso() * w, caso() * h, 120, 120); } return; }
        x.fillStyle = "#F4F1EA"; x.fillRect(0, 0, w, h); x.fillStyle = col; x.beginPath();
        [[30, 18], [42, 12], [58, 12], [70, 18], [85, 33], [74, 43], [68, 37], [68, 87], [32, 87], [32, 37], [26, 43], [15, 33]]
          .forEach(([a, b], i) => { if (i) x.lineTo(a * w / 100, b * h / 100); else x.moveTo(a * w / 100, b * h / 100); });
        x.closePath(); x.fill();
      };
      disegna(piano[0][0]);
      const rec = new MediaRecorder(c.captureStream(25), { mimeType: "video/webm;codecs=vp8", videoBitsPerSecond: 2e6 }), pezzi = [];
      rec.ondataavailable = e => { if (e.data.size) pezzi.push(e.data); };
      rec.start(100);
      for (const [col, ms] of piano) { const t0 = performance.now(); while (performance.now() - t0 < ms) { disegna(col); await new Promise(r => setTimeout(r, 40)); } }
      await new Promise(r => { rec.onstop = r; rec.stop(); });
      const blob = new Blob(pezzi, { type: "video/webm" });
      const u8 = new Uint8Array(await blob.arrayBuffer()); let s = "";
      for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
      return btoa(s);
    }, PIANI[tipo]);
    VIDEO[tipo] = Buffer.from(b64, "base64");
  }
  return { name: "armadio.webm", mimeType: "video/webm", buffer: VIDEO[tipo] };
}

/** Tocca un pulsante che apre la scelta di un file e passa il file (come farebbe l'utente dalla galleria). */
async function scegliFile(p, pulsante, file) {
  const [scelta] = await Promise.all([p.waitForEvent("filechooser"), pulsante.click()]);
  await scelta.setFiles(file);
  return scelta;
}

/** Analizza una foto del look con l'AI vera dell'app (in un telefono a parte) e dice cosa trova: serve a preparare
 *  nell'armadio un capo "uguale" a quello della foto. Il risultato si ricorda per tutto il giro di prove. */
const LOOK = {};
async function analisiLook(nomeFoto) {
  if (LOOK[nomeFoto]) return LOOK[nomeFoto];
  const ctx = await browser.newContext();
  try {
    await ctx.route(u => !u.href.startsWith(base()), r => r.abort());
    const p = await ctx.newPage();
    await p.goto(base() + "fonts/LICENSE-Manrope.txt");
    const b64 = fs.readFileSync(path.join(DATI, nomeFoto)).toString("base64");
    LOOK[nomeFoto] = await p.evaluate(async b64 => {
      const ai = await import("../ai.js");
      const blob = await (await fetch("data:image/jpeg;base64," + b64)).blob();
      const r = await ai.analizzaLook(await ai.caricaImmagine(blob));
      if (r.errore) return r;
      return { capi: r.capi.map(c => ({ categoria: c.categoria, hex: c.hex, colore: c.colore })) };
    }, b64);
  } finally { await ctx.close(); }
  assert(!LOOK[nomeFoto].errore, "L'AI non riesce ad analizzare " + nomeFoto + ": " + LOOK[nomeFoto].errore);
  return LOOK[nomeFoto];
}

module.exports = {
  ESEMPI, analisiLook,
  VEDI, ATTESA, ATTESA_AI, avvia, ferma, base, assert, COLORI, CATEGORIE, TIPI, OCC_BASE, lista, capoDa,
  data, isoData, dataBella, apriTelefono, capiNelTelefono, locale, vedo, nonVedo, testoVisibile, messaggi, avviso, capiIn,
  fotoCapo, fotoSenzaPersone, fotoDiProva, video, scegliFile
};
