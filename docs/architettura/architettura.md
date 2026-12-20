# FitMood AI – Scheda tecnica

*Donato (architetto), dicembre 2026. Scritta per chi non programma: cosa c'è "sotto il cofano" e perché.*

## In una frase
FitMood AI è un **sito web** che si apre dal telefono con un link. Tutto il lavoro (riconoscere i capi, l'armocromia,
la silhouette, creare gli outfit) lo fa **il telefono stesso**: non c'è un server nostro, non ci sono account, non si paga nulla.

## Con cosa è fatto
| Pezzo | Linguaggio | A cosa serve |
|---|---|---|
| `sito/index.html` | HTML + CSS | La "struttura" della pagina e lo stile (colori, caratteri, forme) |
| `sito/app.js` | JavaScript | L'app vera e propria: schermate, armadio, outfit, meteo, valigia, diario, profilo |
| `sito/ai.js` | JavaScript | Le analisi delle foto (usa i modelli AI qui sotto) |
| `sito/ai/` | file dei modelli + WebAssembly | Il "cervello" dell'AI, scaricato dal sito la prima volta |
| `sito/fonts/` | caratteri | Fraunces (titoli) e Manrope (testo), salvati nel sito: niente Google Fonts |

- **HTML** = lo scheletro della pagina. **CSS** = il vestito (colori, spazi). **JavaScript** = i muscoli (cosa succede quando tocchi).
- **WebAssembly (wasm)** = un formato che permette al browser di far girare programmi veloci, come i modelli AI.

## Dove gira
- **Il sito** è ospitato gratis su **GitHub Pages**. A ogni modifica della cartella `sito/` sul ramo `main`, un'automazione
  (`.github/workflows/sito.yml`) lo pubblica e aggiunge un "numero di versione" ad `app.js`, così i telefoni scaricano l'ultima.
- **Tutto il resto gira nel browser del telefono** (Safari, Chrome…). GitHub consegna solo i file, non vede foto né dati.

## Dove stanno i dati
Solo **sul telefono**, dentro il browser usato. Non c'è copia online.

| Dove | Cosa | Nome |
|---|---|---|
| IndexedDB (un piccolo archivio del browser) | I capi dell'armadio, con le loro foto ritagliate | archivio `fitmood`, scomparto `capi` |
| localStorage (un "blocco note" del browser) | Città scelta | `fitmood.citta` |
| | Ultimo meteo (per non richiederlo ogni volta, vale 30 minuti) | `fitmood.meteo` |
| | Risultati di palette e silhouette (non le foto!) | `fitmood.profilo` |
| | Diario dei look (date e quali capi) | `fitmood.look` |

Le **foto di sé** (selfie, foto intera, foto del look) si analizzano e si buttano: non si salvano e non partono mai dal telefono.

## I modelli AI (MediaPipe di Google, open source, licenza Apache 2.0)
Si scaricano dal nostro sito solo quando servono, poi restano nella memoria del browser (cache).

| File | Peso | Cosa fa | Quando |
|---|---|---|---|
| motore `wasm/` | ~11 MB | Fa girare i modelli nel browser | Alla prima foto |
| `scontorno.tflite` | 6 MB | Separa il capo dallo sfondo partendo dal centro della foto | Ogni capo (foto o video) |
| `classificatore.tflite` | 5 MB | Riconosce l'oggetto (1000 categorie) e suggerisce la categoria, solo se è abbastanza sicuro | Ogni capo |
| `persona.tflite` | 16 MB | Divide una persona in pelle, capelli, vestiti, sfondo | Selfie, foto intera, look |
| `viso.task` | 3,6 MB | Trova i punti del viso, compresi gli occhi (per il colore dell'iride) | Selfie (armocromia) |
| `corpo.task` | 5,6 MB | Trova spalle, fianchi, ginocchia, caviglie | Foto intera (silhouette) e look |

Senza AI: il **colore principale** si calcola contando i pixel del capo; gli **outfit** nascono da **regole di stile**
(occasione, stile, palette, un solo colore "forte", capospalla se fa freddo).

## Servizi esterni
| Servizio | Cosa riceve | Costo |
|---|---|---|
| **GitHub Pages** | La richiesta dei file del sito (e l'indirizzo IP, come ogni sito) | Gratis |
| **Open-Meteo** (open-meteo.com) | Il nome della città cercata o le coordinate (arrotondate a ~1 km); dati CC BY 4.0, va citato "Open-Meteo.com" | Gratis (uso non commerciale) |

Nient'altro: niente statistiche, niente pubblicità, niente font esterni.

## Il flusso principale
```mermaid
flowchart LR
  A[📷 Foto o video del capo] --> B[Telefono: rimpicciolisce la foto]
  B --> C[AI nel telefono:<br/>scontorno + classificatore]
  C --> D[Colore principale<br/>dai pixel del capo]
  D --> E{L'utente controlla<br/>tipo e colore}
  E -->|Salva| F[(Armadio<br/>IndexedDB nel telefono)]
  M[🌤️ Open-Meteo<br/>solo la città] --> G
  P[Palette e silhouette<br/>in localStorage] --> G
  F --> G[Regole di stile:<br/>occasione, stile, colori, meteo]
  G --> H[✨ Outfit del giorno,<br/>proposte, valigia]
  S[🤳 Selfie / foto intera] --> X[AI nel telefono:<br/>persona + viso/corpo]
  X -->|solo risultati| P
  X -.->|la foto si butta| Z[🗑️]
```

## Costi
**Zero.** GitHub Pages gratis, Open-Meteo gratis, MediaPipe gratis e open source, nessun server, nessun database online.
L'unico "costo" è per l'utente: la prima volta scarica circa 22 MB (capi) e fino a ~25 MB in più (profilo e look). Meglio col Wi-Fi.

## Limiti da conoscere
- **Open-Meteo gratis solo per uso non commerciale.** Quando l'app guadagnerà (Premium, affiliazioni) serve il loro piano a
  pagamento o un altro servizio meteo.
- **Niente backup online.** Se si cancellano i dati del browser, si cambia telefono o il browser libera spazio, l'armadio si perde.
  Su iPhone, Safari può cancellare i dati di un sito non aperto da 7 giorni (meno rischio se aggiunto alla schermata Home).
- **I dati sono legati al browser**: l'armadio fatto con Chrome non si vede con Safari, né su un altro telefono.
- **Telefoni vecchi o con poca memoria**: i modelli sono pesanti; il video lungo è l'operazione più a rischio.
- **L'AI è indicativa**: armocromia e silhouette dipendono da luce, foto e vestiti; l'utente può sempre scegliere a mano.
- **Niente prova virtuale realistica** (servirebbero servizi a pagamento): al suo posto un collage dei capi.
