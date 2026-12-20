# FitMood AI – regole del progetto

## Con l'utente
- Parla SEMPRE in italiano, in modo semplice: l'utente non programma, ma fa la tester di mestiere e vuole imparare
  (spiega le scelte, non fare solo tu).
- Guidala un passo alla volta; quando serve un'azione sua (GitHub, Supabase…), spiega dove toccare e chiedi uno screenshot se si blocca.
- Le prove si aggiungono e si eseguono SOLO quando lo chiede lei: consumano token. Dopo una modifica fai solo il controllo veloce della sintassi.

## Il progetto
- "FitMood AI – Il tuo armadio. Infiniti outfit.": personal stylist digitale nel telefono (idea completa in `docs/idea.md`).
- Vincolo: **nessun servizio a pagamento**. L'AI gira nel browser del telefono (modelli open source scaricati dal sito),
  gli outfit nascono da regole di stile. Niente prova virtuale realistica: al suo posto un collage.
- Privacy: foto e misure sono dati personali delicati. Vanno analizzate sul telefono, mai condivise; "cancella tutto" sempre disponibile.
- Sito su GitHub Pages (cartella `sito/`). I capi e le foto sono salvati SOLO sul telefono (IndexedDB): niente account per ora.
  Account e salvataggio online (Supabase, piano gratuito) si aggiungono dopo, se servono.
- AI nel telefono: MediaPipe (Apache 2.0) in `sito/ai/` (libreria, wasm e due modelli, ~25 MB scaricati alla prima foto):
  `scontorno.tflite` (toglie lo sfondo partendo dal centro), `classificatore.tflite` (suggerisce la categoria, solo se è sicuro).
  Fase 3: `persona.tflite` (pelle/capelli), `viso.task` (occhi), `corpo.task` (spalle/fianchi). Le foto di sé si analizzano e si buttano:
  si salvano solo i risultati in localStorage (`fitmood.profilo`), cancellati da "cancella tutto".
  Look di oggi: foto intera vestita → l'app separa sopra/sotto/scarpe (persona.tflite + corpo.task), riconosce i capi già
  nell'armadio (stesso tipo, colore simile) e aggiunge solo i nuovi; diario dei look in localStorage (`fitmood.look`).
  Altre chiavi localStorage: `fitmood.preferiti` (outfit salvati), misure dentro `fitmood.profilo`. Copia di sicurezza: file JSON
  scaricato/ripristinato dal Profilo. Revisione di Donato in `docs/architettura/revisione-robustezza.md` (punti corretti il 20/12).
  Il colore principale si calcola sui pixel del capo. Codice in `sito/ai.js`; l'app è `sito/app.js`.
- Meteo vero: Open-Meteo (gratuito, senza chiave, dati CC BY 4.0, citare "Open-Meteo.com"). Si invia solo città/coordinate.
  Città predefinita Salerno, scelta dall'utente (ricerca o posizione) salvata nel telefono. ATTENZIONE: il piano gratuito
  di Open-Meteo è per uso NON commerciale: quando l'app guadagnerà (Premium, affiliazioni) serve il loro piano a pagamento o un altro servizio.
- Fasi: 1 prototipo (fatto) · 2 guardaroba con foto + outfit (fatto: foto, scontorno, colore, categoria, outfit con i propri capi) · 3 armocromia (selfie → stagione) e silhouette (foto intera → forma) e video dell'armadio (un capo alla volta, 2-3 s: l'app li trova, l'utente controlla e salva) fatti · 4 prova virtuale (collage), shopping, tendenze · 5 abbonamenti, social, partner.
- Stile: minimal, elegante, premium, prima il telefono. Colori #181818 #F7F4EE #D9C3A8 #A3AA97 #FFFFFF.
  Caratteri Fraunces (titoli) e Manrope (testo) salvati nel sito, niente Google Fonts.

## Agenti (solo su richiesta)
- Tester "Elisa": `.claude/agents/tester.md`
- Project manager "Giovanna": `.claude/agents/project-manager.md` (documenti in `docs/`)
- Architetto "Donato": `.claude/agents/architetto.md` (documenti in `docs/architettura/`)
