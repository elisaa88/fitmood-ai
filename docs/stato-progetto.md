# FitMood AI – Stato del progetto

*Aggiornato il 22 dicembre 2026 (Donato, architetto). Serve a riprendere il lavoro in una sessione nuova, senza la storia
delle chat precedenti. App: https://elisaa88.github.io/fitmood-ai/ · Prove: https://elisaa88.github.io/fitmood-ai/prove/*

## Fatto

### Fase 1 – Prototipo ✅
Sito navigabile da telefono: benvenuto, Oggi, Armadio, Outfit, Profilo, barra in basso, capi d'esempio, stile del marchio
(colori e caratteri salvati nel sito).

### Fase 2 – Armadio con foto e outfit ✅
- Aggiungere un capo con foto, galleria o a mano; l'AI nel telefono toglie lo sfondo, trova il colore (28 colori) e suggerisce
  la categoria se è sicura. Foto ridotte a 640 px, senza GPS.
- 8 categorie (compresa "Casa e notte", fuori dagli outfit) e 32 tipi di capo; nome accordato ("Camicia rossa").
- Outfit con regole di stile: occasione, stile, palette, meteo; fino a 3 proposte con il "perché".
- Meteo vero (Open-Meteo), città a scelta o posizione; valigia con le previsioni del posto.

### Fase 3 – Profilo, video, look ✅
- **Armocromia** dal selfie (stagione, sottotono, contrasto, colori) o **scelta a mano**; **silhouette** dalla foto intera
  (proporzioni e forma) o **scelta a mano**. Le foto si buttano, restano solo i risultati.
- **Video dell'armadio**: un capo alla volta, l'app li trova, l'utente controlla e salva.
- **Look di oggi**: foto vestita → sopra/sotto/scarpe, riconosce i capi già nell'armadio, aggiunge solo i nuovi; diario dei look.

### Dopo la Fase 3 (20-21 dicembre)
- Correzioni della revisione di Donato (tutti i 15 punti: vedi `docs/architettura/revisione-robustezza.md`).
- Outfit **preferiti** (♡ Salva → Outfit → Diario), **misure** salvate, **copia di sicurezza** (scarica/ripristina un file),
  **informativa privacy** nell'app, **"Cancella tutti i miei dati"** completo.
- **✏️ Modifica capo** (21/12): dal dettaglio di un capo proprio si riapre la scheda già compilata ("Salva le modifiche").
- **Prove di Elisa**: 7 batterie Gherkin, 108 prove (103 automatiche, 5 manuali), 8 di fumo. Ultimo giro completo
  conosciuto: 20/12/2026, tutte le automatiche superate (140 giri su 140, più 5 manuali).
- **Pipeline CI/CD** su GitHub Actions: prove (solo le batterie toccate, con analisi d'impatto) → dashboard con storico
  7 giorni → pubblicazione del sito e di `/prove/` → semaforo; giro completo ogni notte.
- Documenti di Giovanna (`docs/business.md`, `requisiti.md`, `tracciabilita.md`) e di Donato (`docs/architettura/`).

## In sospeso

### Domande aperte di Giovanna (da decidere con l'utente)
1. **Outfit del giorno sempre "Lavoro, classico"** (anche il sabato e la domenica). Proposta: dal lunedì al venerdì
   "Lavoro", nel weekend "Tempo libero" (eventualmente occasione/stile preferiti scelti dall'utente).
2. **Valigia**: massimo 7 giorni (le previsioni arrivano a 16), stile sempre "casual", campo città precompilato con "Parigi".
   Proposta: più giorni, scelta dello stile, campo vuoto.

> Nota: in `docs/requisiti.md` la sezione "Domande e decisioni aperte" elenca ancora anche domande già risolte
> (misure, preferiti, cancella tutto, modifica capo, beige/sabbia per l'Inverno, look riconosciuto per categoria + colore):
> va aggiornata da Giovanna.

### Prove
- **5 prove @manuale** da fare a mano sul telefono, con foto e video veri: B99 (vestiti che non si separano dallo sfondo),
  B100 (gonna e scarpe nel look), B104 (selfie con luce gialla), B107 (foto intera difficile), B108 (video vero dell'armadio).
- **"Modifica capo"** non ha ancora prove automatiche né criteri di accettazione in `docs/requisiti.md` (BR-05):
  da scrivere (Giovanna per gli AC, Elisa per gli scenari, probabilmente in `armadio.feature`).
- Il **triage dei fallimenti** (classificare una prova fallita: errore dell'app, della prova o dell'ambiente) esiste solo
  nel progetto Biblioteca, non qui: da portare in FitMood se serve.

### Funzioni future
- **Fase 4**: prova virtuale come **collage** dei capi (oggi il pulsante mostra solo un avviso), **shopping intelligente**
  (capi mancanti che creano più abbinamenti), **tendenze** — sempre senza servizi a pagamento.
- **Fase 5**: abbonamenti/Premium, condivisione social, partner e affiliazioni.
- **Account e salvataggio online** (Supabase, piano gratuito): solo se serviranno. Prima di guadagnare, il meteo deve passare
  a un piano commerciale (Open-Meteo gratis solo per uso non commerciale).
- Informativa privacy da far rivedere prima di aprire l'app al pubblico.

## Come riprendere
1. Leggere `CLAUDE.md` (regole e comandi), poi questo file, poi `docs/architettura/architettura.md`.
2. Controllare lo stato delle prove sulla dashboard (/prove/) o su GitHub → Actions.
3. Sul computer: `node tester/server.js 8080` e aprire http://127.0.0.1:8080/ per vedere l'app.
4. Le prove si lanciano solo se l'utente lo chiede (`cd tester && node esegui-bdd.js --tag @fumo` per le essenziali).
5. Dopo ogni modifica all'app: `node --check sito/app.js`; un push su `main` che tocca `sito/` o `tester/` fa partire la
   pipeline e pubblica il sito.
6. Se si aggiunge una funzione: aggiornare requisiti (Giovanna), prove e `tester/batterie.json` (Elisa), e questo file.
