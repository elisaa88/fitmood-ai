/* FitMood AI – analisi delle foto DENTRO il telefono (nessuna foto lascia il dispositivo).
   Usa MediaPipe (Google, licenza Apache 2.0) con due modelli salvati nel sito:
   - scontorno.tflite: separa il capo dallo sfondo partendo dal centro della foto;
   - classificatore.tflite: riconosce oggetti (1000 categorie, tra cui molti capi) per suggerire la categoria.
   Il colore principale si calcola sui pixel del capo, senza AI. */
import { FilesetResolver, ImageClassifier, InteractiveSegmenter } from "./ai/vision_bundle.mjs";

const base = new URL("./ai/", import.meta.url).href;
let motori = null;

/** Prepara i modelli (la prima volta li scarica: circa 25 MB, poi restano nella cache del telefono). */
export function prepara() {
  if (!motori) motori = (async () => {
    const fs = await FilesetResolver.forVisionTasks(base + "wasm");
    const [cls, seg] = await Promise.all([
      ImageClassifier.createFromOptions(fs, { baseOptions: { modelAssetPath: base + "classificatore.tflite", delegate: "CPU" }, maxResults: 15, runningMode: "IMAGE" }),
      InteractiveSegmenter.createFromOptions(fs, { baseOptions: { modelAssetPath: base + "scontorno.tflite", delegate: "CPU" }, outputCategoryMask: true, outputConfidenceMasks: false })
    ]);
    return { cls, seg };
  })().catch(e => { motori = null; throw e; });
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
  const img = await createImageBitmap(file, { imageOrientation: "from-image" });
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
