# FitMood AI – Registro delle decisioni (ADR)

*Donato (architetto), dicembre 2026. Ogni decisione: perché è nata (contesto), cosa abbiamo scelto, cosa abbiamo scartato e cosa comporta.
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
