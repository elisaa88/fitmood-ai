# FitMood AI – Scheda tecnica

*Donato (architetto). Prima versione dicembre 2026, **allineata al codice il 22 dicembre 2026** (ultimo cambiamento all'app:
"✏️ Modifica" di un capo, 21/12). Scritta per chi non programma: cosa c'è "sotto il cofano" e perché.*

## In una frase
FitMood AI è un **sito web** che si apre dal telefono con un link (https://elisaa88.github.io/fitmood-ai/). Tutto il lavoro
(riconoscere i capi, armocromia, silhouette, creare gli outfit) lo fa **il telefono stesso**: non c'è un server nostro,
non ci sono account, non si paga nulla.

## Con cosa è fatto
| Pezzo | Linguaggio | A cosa serve |
|---|---|---|
| `sito/index.html` | HTML + CSS | La struttura della pagina e lo stile (colori, caratteri, forme). Carica `app.js?v=__V__` |
| `sito/app.js` | JavaScript | L'app vera e propria (~1070 righe, divise in sezioni `/* ---------- nome ---------- */`) |
| `sito/ai.js` | JavaScript (modulo) | Le analisi delle foto e dei video con i modelli AI; caricato solo quando serve |
| `sito/ai/` | modelli + WebAssembly | Il "cervello" dell'AI (MediaPipe 0.10.35), scaricato dal sito la prima volta |
| `sito/fonts/` | caratteri | Fraunces (titoli) e Manrope (testo), salvati nel sito: niente Google Fonts |
| `tester/` | JavaScript + Gherkin | Le prove automatiche di Elisa (non fanno parte dell'app, vedi sotto) |
| `.github/workflows/sito.yml` | YAML | La pipeline: prove → dashboard → pubblicazione → semaforo |

- **HTML** = lo scheletro della pagina. **CSS** = il vestito. **JavaScript** = i muscoli (cosa succede quando tocchi).
- **WebAssembly (wasm)** = un formato che permette al browser di far girare programmi veloci, come i modelli AI.

### Le sezioni di `sito/app.js`
Le stesse sezioni servono all'analisi d'impatto delle prove (`tester/batterie.json`, chiave `"codice"`).

| Sezione | Cosa contiene |
|---|---|
| (inizio) | le prime righe prima di ogni sezione (commento e apertura) |
| dati di esempio | capi d'esempio, categorie, 32 tipi di capo, palette delle 4 stagioni, silhouette; anche versione dei file e `conAI()`, che carica `ai.js` e impedisce due analisi insieme |
| archivio sul telefono (IndexedDB) | apertura archivio, `normalizza()` dei capi vecchi, `proteggiDati()`, messaggi d'errore chiari |
| meteo vero | Open-Meteo: meteo di oggi, cache 30 minuti, consiglio |
| disegni dei capi (SVG) | il disegno usato per i capi senza foto |
| piccoli aiuti | `esc()` (protezione del testo), date, toast |
| il "motore" degli outfit | regole di stile, punteggio, massimo 8 capi per gruppo, memoria dei risultati (`MEMO`) |
| schermate | Oggi, Armadio, Outfit (Crea / Valigia / Diario), Profilo |
| Fase 3: selfie | armocromia e silhouette dalle foto |
| il foglio "Aggiungi" | i fogli che salgono dal basso, le 4 scelte del "+", foto e galleria |
| Fase 3: video | video dell'armadio, look di oggi, scheda del capo (nuovo **e modifica**), dettaglio, cancella tutto |
| copia di sicurezza | scarica / ripristina il file JSON, informativa privacy, ricerca città, valigia, scelta città |
| navigazione | barra in basso, benvenuto, gestione dei tocchi, avvio |

## Architettura in un disegno
```mermaid
flowchart TB
  subgraph GH["GitHub (gratis)"]
    REPO[(Repository<br/>elisaa88/fitmood-ai)]
    PAGES[GitHub Pages<br/>sito + /prove/]
  end
  subgraph TEL["Telefono dell'utente (browser)"]
    APP[app.js<br/>schermate e regole di stile]
    AI[ai.js + sito/ai/<br/>MediaPipe in WebAssembly]
    IDB[(IndexedDB 'fitmood'<br/>capi + foto ridotte)]
    LS[(localStorage<br/>fitmood.*)]
    FILE[/Copia di sicurezza<br/>file .json/]
  end
  OM[Open-Meteo<br/>meteo e ricerca città]
  REPO -->|pipeline| PAGES
  PAGES -->|file del sito e modelli| APP
  APP --> AI
  APP <--> IDB
  APP <--> LS
  APP <-->|scarica / ripristina| FILE
  APP -->|solo città o coordinate ~1 km| OM
```

## Dove gira
- **Il sito** è ospitato gratis su **GitHub Pages**. Lo pubblica la pipeline `.github/workflows/sito.yml` (vedi sotto):
  a ogni modifica di `sito/`, `tester/` o del workflow sul ramo `main`, ogni notte e quando la si lancia a mano.
- **Versione dei file**: la pipeline sostituisce `__V__` in `index.html` con il commit (`app.js?v=abc1234`); `app.js` legge
  la propria versione e carica `ai.js?v=abc1234`. Così il telefono non mescola file vecchi e nuovi. I modelli in `sito/ai/`
  non hanno versione: se se ne cambia uno, va cambiato anche il nome del file.
- **Tutto il resto gira nel browser del telefono**. GitHub consegna solo i file, non vede foto né dati.

## Dove stanno i dati
Solo **sul telefono**, dentro il browser usato. Non c'è copia online.

| Dove | Cosa | Nome |
|---|---|---|
| IndexedDB | I capi dell'armadio (id, nome, categoria, tipo, forma, colore, occasioni, stili, "da inverno", data) con la foto ridotta | archivio `fitmood` (versione 1), scomparto `capi` |
| localStorage | Città scelta (nome + coordinate; con "Usa la mia posizione" coordinate arrotondate a ~1 km) | `fitmood.citta` |
| | Ultimo meteo (vale 30 minuti) | `fitmood.meteo` |
| | Profilo: risultati di armocromia e silhouette (**non le foto**), scelte a mano o calcolate, misure facoltative (altezza, taglia) | `fitmood.profilo` |
| | Diario dei look: un look al giorno (data, capi, se è nato da una foto), massimo 60 | `fitmood.look` |
| | Outfit preferiti (♥ Salva), massimo 50 | `fitmood.preferiti` |

- Il **primo capo salvato** chiede al browser lo spazio "persistente" (`navigator.storage.persist()`), così il telefono non
  lo svuota da solo quando manca spazio.
- I capi salvati da versioni vecchie si completano da soli all'apertura (`normalizza()`): la pagina non va in errore.

## I modelli AI (MediaPipe di Google, open source, licenza Apache 2.0)
Si scaricano dal nostro sito solo quando servono, poi restano nella cache del browser. Calcolo su CPU per la massima
compatibilità. Tempo massimo: 90 s per il motore, 120 s per i modelli dei capi (poi un errore chiaro, non una clessidra infinita).

| File | Peso | Cosa fa | Quando |
|---|---|---|---|
| motore `wasm/` | ~11 MB (una delle due versioni, con o senza SIMD) | Fa girare i modelli nel browser | Alla prima foto |
| `scontorno.tflite` | 6 MB | Separa il capo dallo sfondo partendo dal centro della foto | Ogni capo (foto o video) |
| `classificatore.tflite` | 5 MB | Riconosce l'oggetto (1000 categorie) e suggerisce la categoria, solo se è abbastanza sicuro | Ogni capo |
| `persona.tflite` | 16 MB | Divide una persona in pelle, capelli, vestiti, sfondo | Selfie, foto intera, look |
| `viso.task` | 3,6 MB | Trova i punti del viso, compresi gli occhi (colore dell'iride) | Selfie (armocromia) |
| `corpo.task` | 5,6 MB | Trova spalle, fianchi, ginocchia, caviglie | Foto intera (silhouette) e look |

- Dopo selfie, foto intera o look, i tre modelli "del profilo" (persona, viso, corpo) si **chiudono** (`liberaProfilo()`)
  per liberare memoria; restano aperti solo scontorno e classificatore.
- Una sola analisi alla volta: se ne parte una seconda, l'app dice "Sto già analizzando…".
- Le foto si rimpiccioliscono sempre (lato lungo 640 px, in `app.js` anche senza AI): pesano poco e perdono i dati nascosti
  (es. posizione GPS).

**Senza AI**: il **colore principale** si calcola contando i pixel del capo (28 colori con nome); gli **outfit** nascono da
**regole di stile** (occasione, stile, palette, un solo colore "forte", capospalla se fa freddo).

## Le funzioni dell'app (stato al 22/12/2026)
| Funzione | Come funziona |
|---|---|
| **Benvenuto e capi d'esempio** | Senza capi propri si vedono capi d'esempio (etichetta "Esempio"); dal primo capo salvato si vedono solo i propri |
| **Aggiungi un capo** ("+") | 4 scelte: foto, galleria, a mano, video. Scheda "Nuovo capo": categoria (8), tipo (32), colore (28), nome accordato (es. "Camicia rossa"), occasioni, stile, "da inverno" |
| **Modifica un capo** (dal 21/12) | Nel dettaglio di un capo proprio: **✏️ Modifica** riapre la stessa scheda del nuovo capo, già compilata, con "Salva le modifiche". Stesso id, stessa foto, stessa data; gli outfit si ricalcolano |
| **Togli dall'armadio** | Con conferma; cancella anche la foto; protetto dal doppio tocco |
| **Video dell'armadio** | Un capo alla volta, fermo 2-3 s, fino a 1 minuto. L'app guarda 2 immagini al secondo, tiene in memoria solo la più nitida di ogni inquadratura ferma, poi analizza ogni capo come una foto. L'utente spunta e salva. Il video non si salva. Chiudendo il foglio la scansione si ferma |
| **Look di oggi** | Foto intera vestita → `persona.tflite` + `corpo.task` separano sopra / sotto (pantaloni o gonna) / scarpe; se un pezzo somiglia a un capo dell'armadio (stessa categoria, colore molto simile) è "già nell'armadio", altrimenti si aggiunge. Si salvano solo i ritagli dei vestiti, mai la foto della persona |
| **Oggi** | Meteo, outfit del giorno (oggi sempre "Lavoro, classico"), "↻ Un altro", "Lo indosso" (va nel diario), scorciatoie a palette e valigia |
| **Outfit → Crea** | Occasione (5) × stile (5) → fino a 3 proposte con il "perché"; ♡ Salva nei preferiti; "Prova virtuale" annunciata per la Fase 4 |
| **Outfit → Valigia** | Città (campo precompilato "Parigi") e giorni (2, 3, 4, 5, 7) → previsioni vere e un outfit per giorno con i capi necessari |
| **Outfit → Diario** | Preferiti ♥ e look degli ultimi 14 giorni (60 conservati) |
| **Profilo** | Armocromia (selfie → stagione, sottotono, contrasto, colori di pelle/capelli/occhi, palette e colori da evitare) **oppure stagione scelta a mano**; silhouette (foto intera → proporzioni spalle/vita/fianchi e forma) **oppure scelta a mano** (nomi comuni: pera, mela…); misure facoltative |
| **Copia di sicurezza** | Profilo → "⬇️ Scarica copia": un file `fitmood-armadio-AAAA-MM-GG.json` con capi (foto comprese), profilo, diario e preferiti. "⬆️ Ripristina" aggiunge i capi che mancano (niente doppioni) |
| **Informativa privacy** | Testo nell'app (Profilo): da far rivedere prima dell'apertura al pubblico |
| **Cancella tutti i miei dati** | Toglie tutte le chiavi `fitmood.*` di localStorage, poi cancella l'intero archivio IndexedDB (funziona anche se non era aperto) e dice cosa è riuscito |

## Privacy
- **Foto di sé** (selfie, foto intera, foto del look): analizzate nel telefono e **buttate**. Restano solo i risultati
  (stagione, tre colori, forma e proporzioni) e, dal look, i ritagli dei vestiti. Mai salvate, mai inviate.
- **Foto dei capi**: salvate solo nel telefono, ridotte e senza GPS.
- **Cosa esce dal telefono**: solo la città (o le coordinate arrotondate) verso Open-Meteo. GitHub Pages e Open-Meteo vedono
  l'indirizzo IP, come ogni sito. Niente statistiche, pubblicità, font esterni.
- Il testo inserito dall'utente passa sempre da `esc()` prima di finire nella pagina.

## Servizi esterni
| Servizio | Cosa riceve | Costo |
|---|---|---|
| **GitHub Pages** | La richiesta dei file del sito (e l'indirizzo IP) | Gratis |
| **GitHub Actions** | Il codice del repository, per far girare prove e pubblicazione | Gratis (repository pubblico) |
| **Open-Meteo** (`api.open-meteo.com`, `geocoding-api.open-meteo.com`) | Nome della città cercata o coordinate; dati CC BY 4.0, va citato "Open-Meteo.com" | Gratis **solo per uso non commerciale** |

## Il flusso principale
```mermaid
flowchart LR
  A[📷 Foto o 🎥 video del capo] --> B[Telefono: foto ridotta a 640 px]
  B --> C[AI nel telefono:<br/>scontorno + classificatore]
  C --> D[Colore principale<br/>dai pixel del capo]
  D --> E{L'utente controlla<br/>tipo e colore}
  E -->|Salva / Salva le modifiche| F[(Armadio<br/>IndexedDB)]
  F -->|✏️ Modifica| E
  M[🌤️ Open-Meteo<br/>solo la città] --> G
  P[Palette e silhouette<br/>localStorage] --> G
  F --> G[Regole di stile:<br/>occasione, stile, colori, meteo]
  G --> H[✨ Outfit del giorno,<br/>proposte, valigia]
  H -->|Lo indosso / ♡| L[(Diario e preferiti<br/>localStorage)]
  S[🤳 Selfie / foto intera] --> X[AI nel telefono:<br/>persona + viso/corpo]
  X -->|solo risultati| P
  LK[📸 Foto del look] --> X2[AI: persona + corpo<br/>ritagli dei vestiti]
  X2 -->|capi nuovi| F
  X2 -->|look di oggi| L
  X -.->|la foto si butta| Z[🗑️]
  X2 -.->|la foto si butta| Z
```

## Le prove automatiche e la pipeline (CI/CD)
Le prove di Elisa stanno in `tester/` (istruzioni complete in `tester/README.md`):
- **7 batterie** in Gherkin (`tester/features/*.feature`): avvio, armadio, outfit, meteo-valigia, profilo, privacy, ai.
  **108 prove** numerate `@B01…@B108` (103 automatiche + 5 `@manuale`); con gli Scenario Outline diventano ~145 giri.
  8 prove `@fumo` girano sempre. Ogni prova porta i criteri `@AC-x.y` di `docs/requisiti.md`.
- **Strumenti**: Cucumber-JS 13.3 (legge gli scenari) + Playwright 1.63 con Chromium grande come un telefono (390 × 844). Node 22.
- **Isolamento**: ogni scenario parte da un telefono nuovo, `tester/server.js` serve `sito/` in locale, Open-Meteo è **finto**
  (nessuna chiamata vera), ogni altra richiesta verso internet o errore JavaScript fa fallire lo scenario.
  L'AI invece è quella **vera** (foto dei capi e video disegnati dalla prova; selfie e foto intera in `tester/dati/`).
- **Analisi d'impatto**: `tester/impatto.js` confronta due commit e, con le regole di `tester/batterie.json`
  (sezioni di `app.js` → batterie; percorsi di file → batterie), sceglie le batterie toccate + le prove @fumo.

```mermaid
flowchart LR
  T{{push su main<br/>sito/ tester/ workflow}} --> P
  N{{ogni notte 01:23 UTC<br/>o a mano}} --> P
  subgraph P[1 · prove]
    I[impatto.js<br/>sceglie le batterie] --> R[esegui-bdd.js<br/>Cucumber + Playwright]
  end
  P -->|risultati.json, impatto.json<br/>artifact 7 giorni| D[2 · dashboard<br/>dashboard.js + storia.json 7 giorni]
  D -->|dashboard-prove| PU[3 · pubblica<br/>sito + /prove/ su GitHub Pages<br/>anche se una prova fallisce]
  D --> S[4 · semaforo<br/>rosso se fallite > 0]
  PU --> S
```

- Su un push girano solo le batterie toccate; di notte e a mano (Actions → "Prove e pubblicazione del sito" → Run workflow)
  girano tutte.
- La **dashboard** è pubblicata in https://elisaa88.github.io/fitmood-ai/prove/ (bollino, riquadri, batterie, andamento
  7 giorni, elenco prove filtrabile con il Gherkin e il motivo dei fallimenti). Lo storico si legge dalla dashboard già
  pubblicata (`/prove/storia.json`).
- Un cambiamento ai soli documenti (`docs/`, `CLAUDE.md`, `README.md`) **non** fa partire la pipeline.

## Costi
**Zero.** GitHub Pages e Actions gratis, Open-Meteo gratis (non commerciale), MediaPipe open source, nessun server, nessun
database online. Il sito pesa ~58 MB su GitHub. Per l'utente: la prima foto di un capo scarica circa 22 MB, il profilo e il
look fino a ~26 MB in più. Meglio col Wi-Fi.

## Limiti da conoscere
- **Open-Meteo gratis solo per uso non commerciale.** Quando l'app guadagnerà (Premium, affiliazioni) serve il loro piano a
  pagamento o un altro servizio meteo.
- **Niente backup online.** Se si cancellano i dati del browser o si cambia telefono, l'armadio si perde, a meno di aver
  scaricato la copia di sicurezza. Su iPhone, Safari può cancellare i dati di un sito non aperto da 7 giorni: l'app invita ad
  aggiungerla alla schermata Home.
- **I dati sono legati al browser**: l'armadio fatto con Chrome non si vede con Safari, né su un altro telefono.
- **Telefoni vecchi o con poca memoria**: i modelli sono pesanti; il video lungo resta l'operazione più impegnativa.
- **L'AI è indicativa**: armocromia e silhouette dipendono da luce, foto e vestiti; l'utente può sempre scegliere a mano.
- **Niente prova virtuale realistica** (servirebbero servizi a pagamento): al suo posto, in Fase 4, un collage dei capi.
- **Le prove con foto e video veri** (5 prove @manuale) si fanno solo a mano, sul telefono.
