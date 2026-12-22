/* FitMood AI – analisi delle foto DENTRO il telefono (nessuna foto lascia il dispositivo).
   Usa MediaPipe (Google, licenza Apache 2.0) con cinque modelli salvati nel sito (sito/ai/):
   - scontorno.tflite: separa il capo dallo sfondo partendo dal centro della foto;
   - classificatore.tflite: riconosce oggetti (1000 categorie, tra cui molti capi) per suggerire la categoria;
   - persona.tflite, viso.task, corpo.task: armocromia, silhouette e look di oggi (foto analizzate e buttate).
   Il colore principale si calcola sui pixel del capo, senza AI. */
import { FilesetResolver, ImageClassifier, InteractiveSegmenter, ImageSegmenter, FaceLandmarker, PoseLandmarker } from "./ai/vision_bundle.mjs";

const base = new URL("./ai/", import.meta.url).href;
let motori = null, fileset = null, persona = null, viso = null, corpo = null;
function wasm() { if (!fileset) fileset = conTempo(FilesetResolver.forVisionTasks(base + "wasm"), 90000).catch(e => { fileset = null; throw e; }); return fileset; }
const opz = file => ({ baseOptions: { modelAssetPath: base + file, delegate: "CPU" }, runningMode: "IMAGE" });
/* segmentatore "persona": divide la foto in sfondo, capelli, pelle del corpo, pelle del viso, vestiti, altro */
function segPersona() {
  if (!persona) persona = wasm().then(fs => ImageSegmenter.createFromOptions(fs, { ...opz("persona.tflite"), outputCategoryMask: true, outputConfidenceMasks: false }))
    .catch(e => { persona = null; throw e; });
  return persona;
}

/** Chiude i modelli usati di rado (persona, viso, corpo) per liberare memoria: si ricaricano dalla cache se servono di nuovo. */
export async function liberaProfilo() {
  for (const nome of ["persona", "viso", "corpo"]) {
    const p = nome === "persona" ? persona : nome === "viso" ? viso : corpo;
    if (nome === "persona") persona = null; else if (nome === "viso") viso = null; else corpo = null;
    if (p) { try { (await p).close(); } catch (e) {} }
  }
}
/* tempo massimo per preparare l'AI (rete lenta): poi errore chiaro invece della clessidra infinita */
function conTempo(p, ms) { return Promise.race([p, new Promise((_, ko) => setTimeout(() => ko(new Error("tempo")), ms))]); }

/** Prepara i modelli (la prima volta li scarica: circa 25 MB, poi restano nella cache del telefono). */
export function prepara() {
  if (!motori) motori = conTempo((async () => {
    const fs = await wasm();
    const [cls, seg] = await Promise.all([
      ImageClassifier.createFromOptions(fs, { baseOptions: { modelAssetPath: base + "classificatore.tflite", delegate: "CPU" }, maxResults: 15, runningMode: "IMAGE" }),
      InteractiveSegmenter.createFromOptions(fs, { baseOptions: { modelAssetPath: base + "scontorno.tflite", delegate: "CPU" }, outputCategoryMask: true, outputConfidenceMasks: false })
    ]);
    return { cls, seg };
  })(), 120000).catch(e => { motori = null; throw e; });
  return motori;
}

/* ---------- colori con un nome ---------- */
export const COLORI = [
  ["bianco", "#F4F3EF"], ["crema", "#E8DCC4"], ["beige", "#CDB58F"], ["sabbia", "#D9C3A8"], ["cammello", "#C19A6B"],
  ["cuoio", "#8A5A3B"], ["marrone", "#6B4A33"], ["cioccolato", "#45301F"], ["grigio", "#9A9A9A"], ["antracite", "#4A4A4A"], ["nero", "#1C1C1C"],
  ["blu notte", "#24324A"], ["blu", "#2F55A4"], ["denim", "#4A6A8C"], ["azzurro", "#A9C3D9"], ["verde", "#3E8E5A"], ["salvia", "#A3AA97"],
  ["oliva", "#6B6B3A"], ["senape", "#C9A23F"], ["giallo", "#E8C547"], ["arancione", "#E07B39"], ["rosso", "#C0392B"], ["mattone", "#A2472F"],
  ["bordeaux", "#6E1F2B"], ["rosa", "#E8A8B8"], ["fucsia", "#D63384"], ["viola", "#7B4B94"], ["lilla", "#B9A2D0"]
];
function lab(r, g, b) {
  const f = v => { v /= 255; return v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92; };
  r = f(r); g = f(g); b = f(b);
  let x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, y = r * 0.2126 + g * 0.7152 + b * 0.0722, z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
  x = t(x); y = t(y); z = t(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const COLORI_LAB = COLORI.map(([n, h]) => [n, lab(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16))]);
export function nomeColore(r, g, b) {
  const p = lab(r, g, b);
  let best = null, d = Infinity;
  COLORI_LAB.forEach(([n, q]) => { const x = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (x < d) { d = x; best = n; } });
  return best;
}
const hex = (r, g, b) => "#" + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();

/** colore principale: k-means (k=3) sui pixel del capo, vince il gruppo più numeroso */
function colorePrincipale(px) {
  if (px.length < 3) return null;
  let c = [px[0], px[Math.floor(px.length / 2)], px[px.length - 1]].map(p => p.slice());
  let gruppi;
  for (let it = 0; it < 8; it++) {
    gruppi = c.map(() => [0, 0, 0, 0]);
    for (const p of px) {
      let k = 0, d = Infinity;
      c.forEach((q, i) => { const x = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (x < d) { d = x; k = i; } });
      const g = gruppi[k]; g[0] += p[0]; g[1] += p[1]; g[2] += p[2]; g[3]++;
    }
    c = gruppi.map((g, i) => g[3] ? [g[0] / g[3], g[1] / g[3], g[2] / g[3]] : c[i]);
  }
  const k = gruppi.reduce((m, g, i) => g[3] > gruppi[m][3] ? i : m, 0);
  return c[k];
}

/* ---------- dalle etichette del classificatore alle nostre categorie ---------- */
const MAPPA = [
  ["top", ["jersey", "t-shirt", "sweatshirt", "cardigan", "pullover", "polo", "vest", "blouse", "shirt", "brassiere", "tank"]],
  ["pantaloni", ["jean", "denim", "trouser", "pants", "sweatpant", "swimming trunks", "short"]],
  ["gonne", ["miniskirt", "overskirt", "hoopskirt", "sarong", "skirt"]],
  ["abiti", ["gown", "abaya", "kimono", "dress", "wedding"]],
  ["capispalla", ["trench coat", "fur coat", "lab coat", "suit", "poncho", "parka", "jacket", "coat", "blazer", "military uniform"]],
  ["scarpe", ["shoe", "loafer", "clog", "sandal", "boot", "sneaker", "slipper", "heel", "pump"]],
  ["accessori", ["purse", "bag", "backpack", "wallet", "sunglass", "stole", "boa", "hat", "sombrero", "bonnet", "mitten", "necklace", "bow tie", "windsor tie", "scarf", "belt", "watch"]]
];
function categoria(classi) {
  const punti = {};
  classi.forEach(c => {
    const nome = (c.categoryName || "").toLowerCase();
    const m = MAPPA.find(([, parole]) => parole.some(p => nome.includes(p)));
    if (m) punti[m[0]] = (punti[m[0]] || 0) + c.score;
  });
  const migliore = Object.keys(punti).sort((a, b) => punti[b] - punti[a])[0];
  return migliore && punti[migliore] >= 0.15 ? migliore : null;   // se l'AI non è abbastanza sicura, sceglie l'utente
}

/** Riduce la foto (lato lungo max 640 px) su un canvas. */
export async function caricaImmagine(file) {
  // si chiede subito al browser una versione piccola: una foto da 48 megapixel intera occuperebbe ~190 MB
  let img;
  try { img = await createImageBitmap(file, { imageOrientation: "from-image", resizeWidth: 960, resizeQuality: "high" }); }
  catch (e) { img = await createImageBitmap(file, { imageOrientation: "from-image" }); }
  const s = Math.min(1, 640 / Math.max(img.width, img.height));
  const cv = document.createElement("canvas");
  cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
  cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
  img.close && img.close();
  return cv;
}

/**
 * Analizza la foto di un capo. Restituisce:
 *  { foto: Blob (png scontornato, oppure jpeg intero se lo scontorno non riesce), scontornato, hex, colore, categoria, etichette }
 */
export async function analizza(cv) {
  const { cls, seg } = await prepara();
  const w = cv.width, h = cv.height, ctx = cv.getContext("2d", { willReadFrequently: true });
  const dati = ctx.getImageData(0, 0, w, h);

  // 1) scontorno: il capo è quello al centro della foto
  let maschera = null;
  seg.segment(cv, { keypoint: { x: 0.5, y: 0.5 } }, r => {
    if (!r.categoryMask) return;
    const m = r.categoryMask.getAsUint8Array();
    const mw = r.categoryMask.width, mh = r.categoryMask.height;
    const centro = m[Math.floor(mh / 2) * mw + Math.floor(mw / 2)];   // il valore che ha il pixel toccato = "capo"
    maschera = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      maschera[y * w + x] = m[Math.floor(y * mh / h) * mw + Math.floor(x * mw / w)] === centro ? 1 : 0;
    r.categoryMask.close && r.categoryMask.close();
  });
  let quota = 0;
  if (maschera) { for (let i = 0; i < maschera.length; i++) quota += maschera[i]; quota /= maschera.length; }
  const scontornato = !!maschera && quota > 0.04 && quota < 0.92;

  // 2) colore principale sui pixel del capo (o della parte centrale, se lo scontorno non è riuscito)
  const px = [];
  const passo = Math.max(1, Math.floor(Math.sqrt(w * h / 6000)));
  for (let y = 0; y < h; y += passo) for (let x = 0; x < w; x += passo) {
    const dentro = scontornato ? maschera[y * w + x] : (x > w * 0.3 && x < w * 0.7 && y > h * 0.3 && y < h * 0.7);
    if (!dentro) continue;
    const i = (y * w + x) * 4; px.push([dati.data[i], dati.data[i + 1], dati.data[i + 2]]);
  }
  const c = colorePrincipale(px) || [128, 128, 128];

  // 3) categoria suggerita (sul capo ritagliato su fondo bianco, se possibile: lo sfondo confonde il modello)
  let perClassi = cv;
  if (scontornato) {
    perClassi = document.createElement("canvas"); perClassi.width = w; perClassi.height = h;
    const pc = perClassi.getContext("2d"), bianco = pc.createImageData(w, h);
    for (let i = 0; i < maschera.length; i++) for (let k = 0; k < 3; k++) bianco.data[i * 4 + k] = maschera[i] ? dati.data[i * 4 + k] : 255;
    for (let i = 3; i < bianco.data.length; i += 4) bianco.data[i] = 255;
    pc.putImageData(bianco, 0, 0);
  }
  const classi = cls.classify(perClassi).classifications[0].categories;

  // 4) l'immagine da salvare: il capo ritagliato su sfondo trasparente
  let foto;
  if (scontornato) {
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (maschera[y * w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.04);
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
    const out = new ImageData(w, h);
    for (let i = 0; i < maschera.length; i++) {
      out.data[i * 4] = dati.data[i * 4]; out.data[i * 4 + 1] = dati.data[i * 4 + 1]; out.data[i * 4 + 2] = dati.data[i * 4 + 2];
      out.data[i * 4 + 3] = maschera[i] ? 255 : 0;
    }
    const tmp = document.createElement("canvas"); tmp.width = w; tmp.height = h; tmp.getContext("2d").putImageData(out, 0, 0);
    const ritaglio = document.createElement("canvas"); ritaglio.width = x1 - x0 + 1; ritaglio.height = y1 - y0 + 1;
    ritaglio.getContext("2d").drawImage(tmp, x0, y0, ritaglio.width, ritaglio.height, 0, 0, ritaglio.width, ritaglio.height);
    foto = await new Promise(ok => ritaglio.toBlob(ok, "image/png"));
  } else {
    foto = await new Promise(ok => cv.toBlob(ok, "image/jpeg", 0.85));
  }
  return { foto, scontornato, hex: hex(c[0], c[1], c[2]), colore: nomeColore(c[0], c[1], c[2]), categoria: categoria(classi),
    etichette: classi.slice(0, 5).map(x => x.categoryName + " " + Math.round(x.score * 100) + "%") };
}


/* ======================= Fase 3: armocromia e silhouette =======================
   Le foto della persona vengono analizzate qui e poi buttate: non si salvano da nessuna parte. */
const SFONDO = 0, CAPELLI = 1, PELLE_CORPO = 2, PELLE_VISO = 3;
function mascheraPersona(seg, cv) {
  let out = null;
  seg.segment(cv, r => {
    const m = r.categoryMask; if (!m) return;
    const d = m.getAsUint8Array(), mw = m.width, mh = m.height, w = cv.width, h = cv.height;
    out = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[y * w + x] = d[Math.floor(y * mh / h) * mw + Math.floor(x * mw / w)];
    m.close && m.close();
  });
  return out;
}
/** colore "tipico" di una zona: mediana in Lab, dopo aver tolto i pixel troppo chiari (riflessi) e troppo scuri (ombre) */
function coloreZona(dati, w, scegli) {
  const px = [];
  for (let i = 0; i < dati.data.length / 4; i++) if (scegli(i)) px.push(lab(dati.data[i * 4], dati.data[i * 4 + 1], dati.data[i * 4 + 2]).concat([dati.data[i * 4], dati.data[i * 4 + 1], dati.data[i * 4 + 2]]));
  if (px.length < 30) return null;
  px.sort((a, b) => a[0] - b[0]);
  const parte = px.slice(Math.floor(px.length * 0.2), Math.ceil(px.length * 0.8));
  const med = k => { const v = parte.map(p => p[k]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
  return { L: med(0), a: med(1), b: med(2), hex: hex(med(3), med(4), med(5)), n: px.length };
}
const tinta = c => (Math.atan2(c.b, c.a) * 180 / Math.PI + 360) % 360;
const croma = c => Math.sqrt(c.a * c.a + c.b * c.b);

/** Armocromia da un selfie. Restituisce le misure e la stagione (indicativa). */
export async function analizzaViso(cv) {
  if (!viso) viso = wasm().then(fs => FaceLandmarker.createFromOptions(fs, { ...opz("viso.task"), numFaces: 1 })).catch(e => { viso = null; throw e; });
  const [seg, fl] = await Promise.all([segPersona(), viso]);
  const w = cv.width, h = cv.height, dati = cv.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h);
  const lm = fl.detect(cv).faceLandmarks[0];
  if (!lm) return { errore: "viso" };
  const m = mascheraPersona(seg, cv);
  const pelle = coloreZona(dati, w, i => m[i] === PELLE_VISO);
  const capelli = coloreZona(dati, w, i => m[i] === CAPELLI);
  // occhi: un anello attorno al centro dell'iride (il centro è la pupilla, nera)
  let occhi = null;
  if (lm.length > 477) {
    const anello = [];
    [[468, 469], [473, 474]].forEach(([c, bordo]) => {
      const cx = lm[c].x * w, cy = lm[c].y * h, r = Math.hypot((lm[bordo].x - lm[c].x) * w, (lm[bordo].y - lm[c].y) * h);
      if (r < 2) return;
      for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const d = Math.hypot(x - cx, y - cy); if (d > r * 0.45 && d < r * 0.85 && x >= 0 && y >= 0 && x < w && y < h) anello.push(y * w + x);
      }
    });
    const set = new Set(anello);
    if (set.size >= 30) occhi = coloreZona(dati, w, i => set.has(i));
  }
  if (!pelle) return { errore: "pelle" };
  // sottotono: tinta della pelle (più verso il giallo = caldo, più verso il rosa = freddo); i capelli aiutano se colorati
  let caldo = (tinta(pelle) - 56) / 6;
  if (capelli && croma(capelli) > 8) caldo += (tinta(capelli) - 55) / 20;
  const sottotono = caldo >= 0 ? "caldo" : "freddo";
  const scuroCapelli = capelli ? capelli.L : pelle.L - 30;
  const contrasto = Math.abs(pelle.L - Math.min(scuroCapelli, occhi ? occhi.L : 100));
  let stagione;
  if (sottotono === "caldo") stagione = (scuroCapelli >= 42 || contrasto < 28) ? "primavera" : "autunno";
  else stagione = (contrasto >= 40 || scuroCapelli < 25) ? "inverno" : "estate";
  return { stagione, sottotono, contrasto: contrasto >= 40 ? "alto" : contrasto >= 25 ? "medio" : "basso",
    sicurezza: Math.abs(caldo) > 1 ? "buona" : "bassa", pelle: pelle.hex, capelli: capelli ? capelli.hex : null, occhi: occhi ? occhi.hex : null };
}

/** Silhouette da una foto intera: larghezze di spalle, vita e fianchi del busto (senza le braccia). */
export async function analizzaCorpo(cv) {
  if (!corpo) corpo = wasm().then(fs => PoseLandmarker.createFromOptions(fs, { ...opz("corpo.task"), numPoses: 1 })).catch(e => { corpo = null; throw e; });
  const [seg, pl] = await Promise.all([segPersona(), corpo]);
  const w = cv.width, h = cv.height;
  const p = pl.detect(cv).landmarks[0];
  if (!p) return { errore: "persona" };
  const vis = i => p[i] && (p[i].visibility == null || p[i].visibility > 0.5) && p[i].x > 0 && p[i].x < 1 && p[i].y > 0 && p[i].y < 1;
  if (![11, 12, 23, 24].every(vis)) return { errore: "intera" };
  if (!(vis(25) || vis(26))) return { errore: "intera" };
  const m = mascheraPersona(seg, cv);
  const spY = (p[11].y + p[12].y) / 2 * h, fiY = (p[23].y + p[24].y) / 2 * h, cx = (p[11].x + p[12].x + p[23].x + p[24].x) / 4 * w;
  if (fiY - spY < h * 0.12) return { errore: "lontano" };
  // larghezza del tratto di persona che contiene il centro del busto, su una riga
  const larg = y => {
    y = Math.round(y); if (y < 0 || y >= h) return 0;
    const dentro = x => m[y * w + x] !== SFONDO;
    let x = Math.round(cx); if (!dentro(x)) return 0;
    let a = x, b = x; while (a > 0 && dentro(a - 1)) a--; while (b < w - 1 && dentro(b + 1)) b++;
    return b - a + 1;
  };
  const busto = fiY - spY;
  const spalle = Math.max(...[0.08, 0.12, 0.16].map(f => larg(spY + busto * f)));
  const vita = Math.min(...[0.55, 0.62, 0.7, 0.78].map(f => larg(spY + busto * f)).filter(v => v > 0));
  const fianchi = Math.max(...[1.0, 1.06, 1.12, 1.18].map(f => larg(spY + busto * f)));
  if (!spalle || !fianchi || !isFinite(vita)) return { errore: "sfondo" };
  if (vita > Math.max(spalle, fianchi) * 1.25) return { errore: "braccia" };
  const s = spalle, v = vita, f = fianchi, piccolo = Math.min(s, f);
  let forma;
  if (v >= Math.max(s, f) * 0.95) forma = "ovale";
  else if (f > s * 1.07) forma = "triangolo";
  else if (s > f * 1.07) forma = "triangolo invertito";
  else if (v < piccolo * 0.78) forma = "clessidra";
  else forma = "rettangolo";
  const r = x => Math.round(x / Math.max(s, f) * 100);
  return { forma, spalle: r(s), vita: r(v), fianchi: r(f) };
}


/* ======================= Fase 3: scansione video dell'armadio =======================
   Si riprende un capo alla volta (2-3 secondi ciascuno). Dal video si prendono 2 immagini al secondo:
   quando l'inquadratura resta ferma su una cosa per almeno 1 secondo, quello è un capo.
   Di ogni capo si sceglie l'immagine più nitida e la si analizza come una foto normale. Il video non si salva. */
function firma(cv) {
  const s = document.createElement("canvas"); s.width = s.height = 24;
  const c = s.getContext("2d", { willReadFrequently: true }); c.drawImage(cv, 0, 0, 24, 24);
  return c.getImageData(0, 0, 24, 24).data;
}
function distanza(a, b) {
  let t = 0, n = 0;
  for (let i = 0; i < a.length; i += 4) { t += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); n += 3; }
  return t / n / 255;
}
function nitidezza(cv) {
  const w = 160, h = Math.max(1, Math.round(cv.height * 160 / cv.width));
  const s = document.createElement("canvas"); s.width = w; s.height = h;
  const c = s.getContext("2d", { willReadFrequently: true }); c.drawImage(cv, 0, 0, w, h);
  const d = c.getImageData(0, 0, w, h).data, g = new Float32Array(w * h);
  for (let i = 0; i < g.length; i++) g[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
  let m = 0, q = 0, n = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, l = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w];
    m += l; q += l * l; n++;
  }
  m /= n; return q / n - m * m;
}
function aspetta(el, ev, ms) {
  return new Promise((ok, ko) => {
    const fine = () => { clearTimeout(t); el.removeEventListener(ev, bene); el.removeEventListener("error", male); };
    const bene = () => { fine(); ok(); }, male = () => { fine(); ko(new Error("video non leggibile")); };
    const t = setTimeout(() => { fine(); ko(new Error("tempo scaduto: " + ev)); }, ms);
    el.addEventListener(ev, bene); el.addEventListener("error", male);
  });
}
/**
 * Scansiona il video dell'armadio. Restituisce { capi: [risultato di analizza() + t (secondo del video)], durata }
 * oppure { errore: "video" | "corto" | "nessuno" | "annullato" }.
 * Lavora "in fila": di ogni inquadratura tiene in memoria solo l'immagine più nitida, le altre si buttano subito
 * (così anche un minuto di video non riempie la memoria del telefono).
 * `annullato()`: se restituisce vero, la scansione si ferma (l'utente ha chiuso il foglio).
 */
export async function scansionaVideo(file, avanti, annullato) {
  const stop = () => annullato && annullato();
  const url = URL.createObjectURL(file), v = document.createElement("video");
  v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = url;
  const scelti = [];               // { firma, cv, t } dei capi trovati
  let durata;
  try {
    try {
      await aspetta(v, "loadeddata", 20000);
      durata = v.duration;
      if (!isFinite(durata)) { v.currentTime = 1e6; await aspetta(v, "seeked", 10000); durata = v.currentTime; }   // alcuni video non dicono la durata
      if (!durata || !isFinite(durata)) throw new Error("durata");
    } catch (e) { return { errore: "video" }; }
    if (durata < 1.5) return { errore: "corto" };
    const n = Math.min(120, Math.max(1, Math.floor(durata / 0.5)));
    const k = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight));
    let gruppo = null, prima = null;
    const chiudi = () => {           // un'inquadratura ferma per almeno 1 secondo = un capo (se non l'abbiamo già visto)
      if (gruppo && gruppo.n >= 2 && !scelti.some(x => distanza(x.firma, gruppo.firma) < 0.035)) scelti.push(gruppo);
      else if (gruppo) gruppo.cv.width = 0;
      gruppo = null;
    };
    for (let i = 0; i < n; i++) {
      if (stop()) return { errore: "annullato" };
      v.currentTime = Math.min(durata - 0.05, i * durata / n + 0.05);
      try { await aspetta(v, "seeked", 10000); } catch (e) { if (i === 0) return { errore: "video" }; break; }
      const cv = document.createElement("canvas"); cv.width = Math.round(v.videoWidth * k); cv.height = Math.round(v.videoHeight * k);
      cv.getContext("2d").drawImage(v, 0, 0, cv.width, cv.height);
      const f = firma(cv), nit = nitidezza(cv);
      if (gruppo && prima && distanza(prima, f) < 0.05) {
        gruppo.n++;
        if (nit > gruppo.nit) { gruppo.cv.width = 0; gruppo.cv = cv; gruppo.nit = nit; gruppo.t = v.currentTime; } else cv.width = 0;
      } else { chiudi(); gruppo = { firma: f, cv, nit, t: v.currentTime, n: 1 }; }
      prima = f;
      avanti && avanti("leggo", (i + 1) / n);
    }
    chiudi();
  } finally { URL.revokeObjectURL(url); v.removeAttribute("src"); v.load(); }
  if (!scelti.length) return { errore: "nessuno" };
  // ogni capo si analizza come una foto: scontorno, colore, categoria
  const capi = [];
  for (let i = 0; i < scelti.length; i++) {
    if (stop()) return { errore: "annullato" };
    avanti && avanti("analizzo", (i + 1) / scelti.length);
    const r = await analizza(scelti[i].cv);
    r.t = scelti[i].t; capi.push(r); scelti[i].cv.width = 0;
  }
  return { capi, durata };
}


/* ======================= Il look di oggi: foto di sé vestita → capi separati =======================
   La foto si analizza qui e poi si butta. Si tengono solo i ritagli dei vestiti (senza la persona). */
const VESTITI = 4, ALTRO = 5;
async function ritaglio(dati, w, h, dentro) {
  let n = 0, x0 = w, y0 = h, x1 = 0, y1 = 0;
  const out = new ImageData(w, h), px = [];
  const passo = Math.max(1, Math.floor(Math.sqrt(w * h / 6000)));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!dentro(x, y, i)) continue;
    n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (let k = 0; k < 3; k++) out.data[i * 4 + k] = dati.data[i * 4 + k];
    out.data[i * 4 + 3] = 255;
    if (x % passo === 0 && y % passo === 0) px.push([dati.data[i * 4], dati.data[i * 4 + 1], dati.data[i * 4 + 2]]);
  }
  if (n < w * h * 0.012) return null;
  const tmp = document.createElement("canvas"); tmp.width = w; tmp.height = h; tmp.getContext("2d").putImageData(out, 0, 0);
  const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.05);
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const r = document.createElement("canvas"); r.width = x1 - x0 + 1; r.height = y1 - y0 + 1;
  r.getContext("2d").drawImage(tmp, x0, y0, r.width, r.height, 0, 0, r.width, r.height);
  const c = colorePrincipale(px) || [128, 128, 128];
  return { foto: await new Promise(ok => r.toBlob(ok, "image/png")), hex: hex(c[0], c[1], c[2]), colore: nomeColore(c[0], c[1], c[2]) };
}
/**
 * Divide la foto di una persona vestita nei suoi capi: sopra, sotto, scarpe.
 * Restituisce { capi: [{ foto, hex, colore, categoria }] } oppure { errore: "persona" | "intera" | "vestiti" }.
 */
export async function analizzaLook(cv) {
  if (!corpo) corpo = wasm().then(fs => PoseLandmarker.createFromOptions(fs, { ...opz("corpo.task"), numPoses: 1 })).catch(e => { corpo = null; throw e; });
  const [seg, pl] = await Promise.all([segPersona(), corpo]);
  const w = cv.width, h = cv.height, dati = cv.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h);
  const p = pl.detect(cv).landmarks[0];
  if (!p) return { errore: "persona" };
  const vis = i => p[i] && (p[i].visibility == null || p[i].visibility > 0.5) && p[i].y > 0 && p[i].y < 1;
  if (![11, 12, 23, 24].every(vis)) return { errore: "intera" };
  if (!(vis(25) || vis(26))) return { errore: "intera" };          // servono almeno le ginocchia, sennò i fianchi sono "indovinati"
  const m = mascheraPersona(seg, cv);
  const spY = (p[11].y + p[12].y) / 2 * h, fiY = (p[23].y + p[24].y) / 2 * h, busto = fiY - spY;
  const taglio = fiY - busto * 0.12;                                   // tra vita e fianchi: qui finisce il sopra
  const caviglie = [27, 28].filter(vis), piedi = [29, 30, 31, 32].filter(vis);
  const scarpeY = caviglie.length ? Math.min(...caviglie.map(i => p[i].y * h)) - h * 0.015 : h;
  const xs = [27, 28, 29, 30, 31, 32].filter(vis).map(i => p[i].x * w);
  const sx0 = xs.length ? Math.min(...xs) - w * 0.08 : 0, sx1 = xs.length ? Math.max(...xs) + w * 0.08 : w;
  const vestito = i => m[i] === VESTITI;
  const capi = [];
  const sopra = await ritaglio(dati, w, h, (x, y, i) => y < taglio && vestito(i));
  if (sopra) capi.push({ ...sopra, categoria: "top" });
  const sotto = await ritaglio(dati, w, h, (x, y, i) => y >= taglio && y < scarpeY && vestito(i));
  if (sotto) {
    // gonna o pantaloni: all'altezza delle ginocchia, in mezzo alle gambe c'è stoffa (gonna) o no (pantaloni)?
    let cat = "pantaloni";
    if (vis(25) && vis(26)) {
      const gy = Math.round((p[25].y + p[26].y) / 2 * h), gx = Math.round((p[25].x + p[26].x) / 2 * w);
      if (gy < h && vestito(gy * w + gx)) cat = "gonne";
    }
    capi.push({ ...sotto, categoria: cat });
  }
  if (caviglie.length && piedi.length) {
    const scarpe = await ritaglio(dati, w, h, (x, y, i) => y >= scarpeY && x >= sx0 && x <= sx1 && (m[i] === VESTITI || m[i] === ALTRO));
    if (scarpe) capi.push({ ...scarpe, categoria: "scarpe" });
  }
  if (!capi.length) return { errore: "vestiti" };
  return { capi };
}
