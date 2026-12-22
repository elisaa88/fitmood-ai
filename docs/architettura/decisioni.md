# FitMood AI – Registro delle decisioni (ADR)

*Donato (architetto), dicembre 2026, aggiornato il 22/12/2026. Ogni decisione: perché è nata (contesto), cosa abbiamo scelto, cosa abbiamo scartato e cosa comporta.
Se una decisione cambia, non si cancella: se ne aggiunge una nuova che la sostituisce.*

---

## ADR-01 · L'AI gira nel browser del telefono, non su servizi a pagamento
- **Stato**: accettata (dicembre 2026).
- **Contesto**: l'obiettivo è spendere zero. I servizi di AI in cloud (riconoscimento immagini, modelli generativi) si pagano a
  ogni foto e richiedono di inviare le foto a terzi.
- **Decisione**: modelli open source (MediaPipe, Apache 2.0) salvati nel nostro sito e fatti girare dal browser con WebAssembly.
  Gli outfit nascono da regole di stile scritte da noi, non da un modello generativo.
- **Alternative scartate**: API di visione o di AI generativa a pagamento (costo per foto, privacy); un nostro server con GPU
  (costo fisso mensile, manutenzione); app nativa (installazione, store, due codici da mantenere).
- **Conseguenze**: ✅ costo zero, funziona anche con tante utenti, foto mai inviate. ⚠️ primo scaricamento pesante (~22-47 MB),
  più lento sui telefoni vecchi, precisione inferiore ai grandi modelli in cloud; le regole di stile vanno curate a mano.

## ADR-02 · I dati restano solo sul telefono (niente account per ora)
- **Stato**: accettata. Da rivedere quando servirà il Premium.
- **Contesto**: foto, misure e colori del viso sono dati personali delicati. Un database online significa account, sicurezza,
  informativa più complessa e (oltre il piano gratuito) costi.
- **Decisione**: capi e foto dei capi in IndexedDB, profilo/diario/città in localStorage, tutto nel browser del telefono.
  "Cancella tutti i miei dati" sempre disponibile.
- **Alternative scartate**: Supabase subito (piano gratuito, ma account e gestione dati personali da subito); Firebase
  (stessi temi, legato a Google); salvare nel cloud solo le foto (il rischio privacy più grande resterebbe).
- **Conseguenze**: ✅ privacy massima, zero costi, nessuna registrazione. ⚠️ niente backup: cambio telefono o pulizia del
  browser = armadio perso; su iPhone Safari può cancellare i dati dopo 7 giorni di non uso. Mitigazioni proposte: chiedere lo
  spazio "persistente", invito ad aggiungere l'app alla Home, esporta/importa su file. Backup online (Supabase) in fase 5.
- **Aggiornamento 20/12/2026**: le tre mitigazioni sono state fatte (vedi ADR-07). Le chiavi in localStorage oggi sono
  `fitmood.citta`, `fitmood.meteo`, `fitmood.profilo` (anche misure), `fitmood.look`, `fitmood.preferiti`.

## ADR-03 · Prova virtuale = collage dei capi, non simulazione realistica
- **Stato**: accettata.
- **Contesto**: "vedere l'outfit addosso" in modo realistico richiede modelli generativi pesanti (virtual try-on), che girano
  solo su server con GPU o tramite servizi a pagamento, e richiedono di inviare la foto della persona.
- **Decisione**: mostrare l'outfit come collage dei capi ritagliati (già scontornati quando si salvano).
- **Alternative scartate**: servizi di try-on a pagamento (costo a immagine, foto della persona inviata fuori); modelli di
  try-on nel browser (troppo pesanti per un telefono oggi).
- **Conseguenze**: ✅ zero costi, nessuna foto di sé usata. ⚠️ meno "effetto wow"; se un giorno ci sarà il Premium si può
  rivalutare con i "crediti AI" previsti nel modello di business.

## ADR-04 · MediaPipe versione 0.10.35, salvato nel nostro sito
- **Stato**: accettata.
- **Contesto**: servivano scontorno, classificazione, segmentazione della persona, punti del viso e del corpo, tutto nel browser
  e con una licenza che permetta l'uso commerciale.
- **Decisione**: MediaPipe Tasks Vision 0.10.35 (libreria, wasm con e senza SIMD, modelli) copiati in `sito/ai/` e caricati
  dal nostro indirizzo, con calcolo su CPU (`delegate: "CPU"`) per la massima compatibilità.
- **Alternative scartate**: caricarlo da un CDN esterno (dipendenza da terzi, che vedrebbero gli accessi; versione che può
  cambiare); TensorFlow.js o ONNX Runtime Web (più lavoro per avere gli stessi modelli pronti); calcolo su GPU (più veloce ma
  instabile su molti telefoni).
- **Conseguenze**: ✅ versione bloccata e stabile, nessuna chiamata esterna, licenza Apache 2.0 (va conservato
  `LICENSE-mediapipe.txt`). ⚠️ gli aggiornamenti sono manuali; il sito pesa ~58 MB su GitHub (sotto i limiti); quando si
  aggiorna un modello conviene cambiargli nome per evitare file vecchi nella cache dei telefoni.
- **Aggiornamento 20/12/2026**: tempo massimo al caricamento (90 s motore, 120 s modelli dei capi) e chiusura dei modelli
  del profilo dopo l'uso (`liberaProfilo()`).

## ADR-05 · Video dell'armadio: "un capo alla volta"
- **Stato**: accettata.
- **Contesto**: riconoscere tanti capi in un video dell'armadio aperto (capi sovrapposti, appesi, in ombra) richiederebbe un
  modello di rilevamento specifico per vestiti, che non esiste pronto, gratuito e leggero per il browser.
- **Decisione**: l'utente riprende un capo alla volta, fermo al centro per 2-3 secondi. L'app prende 2 immagini al secondo,
  trova i momenti in cui l'inquadratura resta ferma (= un capo), sceglie l'immagine più nitida e la analizza come una foto.
  Poi l'utente controlla e salva. Il video non si salva.
- **Alternative scartate**: rilevare più capi nello stesso fotogramma (modello non disponibile gratis nel browser, molti
  errori); inviare il video a un servizio (costo e privacy).
- **Conseguenze**: ✅ funziona con i modelli che abbiamo, risultati controllabili. ⚠️ chiede disciplina all'utente; video
  lunghi pesano sulla memoria del telefono (vedi revisione, punto 2); massimo consigliato 1 minuto.
- **Aggiornamento 20/12/2026**: la scansione lavora "in fila" (in memoria solo l'immagine più nitida di ogni inquadratura,
  massimo 120 immagini lette) e si ferma se l'utente chiude il foglio. Il punto 2 della revisione è risolto.

## ADR-06 · Categorie + tipi di capo
- **Stato**: accettata.
- **Contesto**: le regole degli outfit ragionano per grandi gruppi (top, sotto, scarpe…), ma l'utente pensa per capi precisi
  ("camicia", "jeans", "vestaglia") e vuole vederli chiamati così.
- **Decisione**: due livelli. La **categoria** (top, pantaloni, gonne, abiti, capispalla, scarpe, accessori, casa e notte)
  la usano gli outfit. Il **tipo** (32 tipi, es. camicia, felpa, jeans, sneakers, pigiama, vestaglia) appartiene a una
  categoria e decide nome e disegno. L'AI suggerisce solo la categoria; il tipo parte da uno "di base" e lo sceglie l'utente.
  "Casa e notte" (pigiama, vestaglia) ha l'occasione "casa", quindi non finisce negli outfit per uscire.
- **Alternative scartate**: solo categorie (nomi troppo generici: "Top" invece di "Camicia"); solo tipi (le regole degli outfit
  diventerebbero lunghissime); far indovinare il tipo all'AI (il classificatore non distingue bene camicia/camicetta/blusa).
- **Conseguenze**: ✅ nuovi tipi si aggiungono con una riga, senza toccare le regole. ⚠️ i capi salvati prima dei tipi non
  hanno il campo `tipo`: l'app li mostra con il nome della categoria (gestito); se in futuro si rinomina una categoria o un
  tipo, serve una piccola "migrazione" dei dati salvati.


## ADR-07 · Copia di sicurezza su file, non backup online
- **Stato**: accettata (20 dicembre 2026). Completa ADR-02.
- **Contesto**: con i dati solo nel telefono, un cambio di telefono o la pulizia del browser fanno perdere l'armadio
  (revisione, punto 1). Un backup online vorrebbe dire account e dati personali su un server.
- **Decisione**: in Profilo "⬇️ Scarica copia" crea un file JSON (`fitmood-armadio-AAAA-MM-GG.json`) con capi e foto (in
  base64), profilo, diario e preferiti; "⬆️ Ripristina" lo rilegge e aggiunge solo i capi che mancano. In più: spazio
  "persistente" chiesto al primo capo salvato e invito, su iPhone, ad aggiungere l'app alla schermata Home.
- **Alternative scartate**: backup su Supabase subito (account e privacy da gestire); nessun backup (rischio di perdere tutto).
- **Conseguenze**: ✅ zero costi, il file resta all'utente. ⚠️ va ricordato di farlo; il file contiene dati personali e
  le foto dei capi: è l'utente a custodirlo. Il formato ha `versione: 1`: se cambia, il ripristino dovrà convertire.

## ADR-08 · Prove automatiche BDD (Gherkin + Cucumber + Playwright) e pipeline su GitHub Actions
- **Stato**: accettata (20 dicembre 2026).
- **Contesto**: l'utente è una tester di mestiere e vuole capire e leggere le prove; servono prove ripetibili, gratis, che
  girino da sole a ogni modifica e una pagina dei risultati leggibile da telefono.
- **Decisione**: scenari in **Gherkin** (parole chiave in inglese, frasi in italiano, un solo When) in `tester/features/`,
  eseguiti da **Cucumber-JS** con **Playwright** (Chromium 390 × 844). Meteo finto, internet bloccato, AI vera.
  Pipeline `.github/workflows/sito.yml` in 4 lavori: prove → dashboard → pubblica → semaforo. Analisi d'impatto
  (`tester/impatto.js` + `tester/batterie.json`) per far girare solo le batterie toccate, più 8 prove @fumo; giro completo
  ogni notte e a mano. Dashboard statica pubblicata insieme al sito in `/prove/`, con storico 7 giorni.
- **Alternative scartate**: solo prove a mano (lente, non ripetibili); servizi di test in cloud a pagamento; Selenium/Java
  (più pesante da installare e da leggere); bloccare la pubblicazione se una prova fallisce (l'utente perderebbe il sito
  aggiornato: si è scelto di pubblicare comunque e accendere il semaforo rosso).
- **Conseguenze**: ✅ gratis (repository pubblico), leggibile da chi non programma, tracciabilità @AC ↔ requisiti.
  ⚠️ le prove con foto/video veri restano @manuale; un giro completo dura alcuni minuti; ogni nuova funzione richiede di
  aggiornare `batterie.json` se nasce una nuova sezione di `app.js`. Le prove si scrivono e si lanciano solo su richiesta
  dell'utente (consumano token).

## ADR-09 · Versione nei file al posto della cache "a caso"
- **Stato**: accettata (20 dicembre 2026). Nasce dal punto 8 della revisione.
- **Decisione**: la pipeline mette il commit al posto di `__V__` in `index.html` (`app.js?v=…`); `app.js` legge la propria
  versione e carica `ai.js?v=…`. I modelli in `sito/ai/` non hanno versione: se cambiano, cambia il nome del file.
- **Conseguenze**: ✅ il telefono non mescola file vecchi e nuovi. ⚠️ in locale (`tester/server.js`) `__V__` resta così e
  l'app lo ignora: è normale.

## ADR-10 · "Modifica capo" riusa la scheda del nuovo capo
- **Stato**: accettata (21 dicembre 2026).
- **Contesto**: un capo salvato con categoria, colore o nome sbagliati si poteva solo togliere e rifare.
- **Decisione**: nel dettaglio di un capo proprio c'è **✏️ Modifica**, che riapre la stessa scheda (`schedaCapo(null, capo)`)
  già compilata, intitolata "Modifica capo", con "Salva le modifiche". Si salva con lo **stesso id**, la stessa foto e la
  stessa data di creazione; gli outfit si ricalcolano (`MODIFICHE++`). I capi d'esempio non si modificano.
- **Alternative scartate**: una scheda di modifica separata (doppio codice da mantenere e da provare).
- **Conseguenze**: ✅ una sola scheda, stesse regole (nome accordato, campi obbligatori). ⚠️ la foto non si può cambiare
  dalla modifica; mancano ancora le prove automatiche e i criteri di accettazione in `docs/requisiti.md`.
