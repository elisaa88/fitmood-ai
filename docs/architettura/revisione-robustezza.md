# FitMood AI – Revisione di robustezza e privacy

*Donato (architetto), 20 dicembre 2026. Codice letto: `sito/app.js` (861 righe), `sito/ai.js` (435 righe), `sito/index.html`,
`.github/workflows/sito.yml`. Le righe citate sono quelle di oggi. Nessuna modifica fatta al sito: qui ci sono solo le correzioni proposte.*

> **Stato al 22/12/2026 (ricontrollato sul codice)**: tutti i 15 punti e i due "fuori classifica" sono stati **corretti il
> 20/12/2026** (commit "Correzioni della revisione di Donato…"). Il testo qui sotto è la **fotografia del 20/12**: i numeri di
> riga si riferiscono al codice di allora e **non valgono più** (oggi `app.js` ha ~1070 righe e `ai.js` ~450).
> Restano aperti solo i punti di privacy 3, 4 e 5 della sezione 2 come avvisi (vedi la tabella).

| Punto | Stato oggi | Dove si vede nel codice di oggi |
|---|---|---|
| 1 Armadio che sparisce, nessun backup | ✅ corretto | `proteggiDati()` (storage persistente), invito "schermata Home", copia di sicurezza in Profilo (ADR-07) |
| 2 Video e memoria | ✅ corretto | `scansionaVideo` in `ai.js`: lavora in fila, butta le immagini (`cv.width = 0`) |
| 3 "Cancella tutto" incompleto | ✅ corretto | `cancellaTutto()`: tutte le chiavi `fitmood.*` + `indexedDB.deleteDatabase("fitmood")` |
| 4 Testo senza protezione (XSS) | ✅ corretto | `esc(c.nome)` nel disegno; `normalizza()` accetta solo nomi di colore veri |
| 5 Foto tenute in memoria | ✅ corretto | `foglio()` con `_pulizia` + `revokeObjectURL` alla chiusura |
| 6 Modelli sempre caricati | ✅ corretto | `liberaProfilo()` chiude persona, viso, corpo dopo l'uso |
| 7 Errori sbagliati, niente tempo massimo | ✅ corretto | `erroreSalva()`, `erroreAnalisi()`, `scrivi()` restituisce vero/falso, `conTempo()` 90/120 s |
| 8 File vecchi e nuovi mescolati | ✅ corretto | `ai.js?v=` letto dalla versione di `app.js` (ADR-09) |
| 9 Outfit lenti con armadio grande | ✅ corretto | massimo 8 capi per gruppo + memoria `MEMO` |
| 10 Doppio tocco su "Togli" | ✅ corretto | pulsante disabilitato, `if (i >= 0)` prima di `splice` |
| 11 Dati vecchi → schermata bianca | ✅ corretto | `normalizza()` in `caricaMiei`, controlli su stagione/forma, `try/catch` in `mostra()` |
| 12 Foto originale con GPS | ✅ corretto | `riduciFoto()` in `app.js` (640 px, senza metadati) |
| 13 Analisi dopo la chiusura | ✅ corretto | `OCCUPATA` (una analisi alla volta), scansione annullata se il foglio si chiude |
| 14 File grandi o illeggibili | ✅ corretto | `resizeWidth` in `caricaImmagine`, `aspetta()` ascolta anche `error` |
| 15 Ricerca città mescolata | ✅ corretto | contatore `ultima` in `sceltaCitta()` |
| Fuori classifica: ♡ Salva, misure | ✅ corretto | preferiti in `fitmood.preferiti`, misure in `fitmood.profilo` |
| Privacy 3-4: persone nelle foto dei capi, pezzi di corpo nel look | ⚠️ mitigato | avviso nell'informativa ("controlla che non ci siano persone"); l'utente vede l'anteprima |
| Privacy 5: informativa | ⚠️ in parte | testo nell'app (Profilo → "Leggi l'informativa privacy"), da far rivedere prima dell'apertura al pubblico |

Nuove funzioni dopo la revisione (da guardare alla prossima revisione): **✏️ Modifica capo** (21/12, ADR-10).

---

Gravità: **alta** = si possono perdere dati o la pagina si blocca per molti utenti · **media** = errore reale ma in casi
specifici · **bassa** = fastidio o rischio futuro.

## 1. I problemi trovati (i più importanti prima)

### 1. L'armadio può sparire da solo su iPhone (nessuna protezione dello spazio, nessun backup) – ALTA
- **Dove**: `app.js:107-115` (`apriDb`) e tutto il salvataggio; nel codice non c'è mai `navigator.storage.persist()` né un'esportazione.
- **Cosa succede**: su Safari (iPhone) i dati dei siti non aperti da 7 giorni possono essere cancellati dal sistema
  (vale per IndexedDB e localStorage quando il sito non è aggiunto alla schermata Home). Anche con poco spazio sul telefono
  il browser può svuotare l'archivio. L'utente riapre l'app e trova l'armadio vuoto, senza spiegazioni.
- **Correzione**: dopo il primo capo salvato chiamare `navigator.storage.persist()` (dove esiste); mostrare un invito
  "Aggiungi FitMood alla schermata Home" su iPhone; aggiungere in Profilo "Esporta il mio armadio" / "Importa" (un file
  scaricato sul telefono con capi e foto). Costo zero, e prepara il futuro backup online.

### 2. Il video dell'armadio può far crashare la pagina sui telefoni con poca memoria – ALTA
- **Dove**: `ai.js:315-333` (`fotogrammi`) e `ai.js:338-350`.
- **Cosa succede**: si estraggono fino a 120 immagini (una ogni mezzo secondo) e si tengono **tutte** in memoria come canvas
  640 px (~1-1,2 MB l'una → fino a ~140 MB), oltre ai modelli AI già caricati. Su iPhone vecchi o Android economici la scheda
  si ricarica da sola ("Si è verificato un problema"): il lavoro si perde e l'utente non capisce perché.
- **Correzione**: lavorare "in fila": per ogni fotogramma calcolare subito firma e nitidezza, tenere solo il fotogramma
  migliore del gruppo in corso e buttare gli altri (`cv.width = 0`). In memoria restano solo i capi scelti (pochi).

### 3. "Cancella tutti i miei dati" non cancella tutto – MEDIA (privacy)
- **Dove**: `app.js:717-723`.
- **Cosa succede**: cancella i capi, `fitmood.profilo` e `fitmood.look`, ma **non** `fitmood.citta` (che, con "Usa la mia
  posizione", contiene le coordinate di casa arrotondate a ~1 km) né `fitmood.meteo`. Inoltre, se l'archivio IndexedDB non
  si apre (incognito, errore del browser), il codice si ferma subito: non cancella **neanche** il profilo in localStorage, e
  dice solo "riprova".
- **Correzione**: prima togliere tutte le chiavi che iniziano con `fitmood.` (ciclo su `localStorage`), poi
  `indexedDB.deleteDatabase("fitmood")` (funziona anche senza connessione aperta), riportare in memoria città e meteo ai valori
  iniziali, e dire con chiarezza cosa è riuscito.

### 4. Testo dell'utente inserito senza protezione (XSS) nel disegno dei capi – MEDIA
- **Dove**: `app.js:193` (`aria-label="' + c.nome + '"` nel disegno SVG, usato per i capi senza foto, cioè "Aggiungi a mano").
- **Cosa succede**: il nome lo scrive l'utente (fino a 40 caratteri). Un nome come `"><img src=x onerror=alert(1)>`
  (31 caratteri) esegue codice nella pagina; un nome con le virgolette `"` rompe il disegno. Oggi colpisce solo chi lo scrive,
  ma con la condivisione dei look (fase 5) diventerebbe un attacco vero.
- **Correzione**: `esc(c.nome)` alla riga 193. Per prudenza usare `esc()` anche su `c.colore`, `c.occ`, `c.stili` (righe 331,
  705-707), che arrivano dall'archivio.

### 5. Memoria che non si libera (foto tenute in memoria) – MEDIA
- **Dove**: `app.js:627` (`anteprima`: tiene in memoria la foto **originale**, spesso 3-10 MB), `app.js:674` (`u`, il ritaglio),
  `app.js:547` (le anteprime del video/look: liberate solo se si salva, riga 610; se si chiude con ✕, Esc o tocco fuori, restano).
- **Cosa succede**: ogni capo aggiunto lascia in memoria 1-2 foto fino alla chiusura della pagina. Dopo 20-30 capi in una
  sessione il telefono rallenta e la pagina può ricaricarsi.
- **Correzione**: far accettare a `foglio()` una funzione "alla chiusura" e lì chiamare `URL.revokeObjectURL` per tutte le
  anteprime create in quel foglio (anche quando si salva).

### 6. Tutti i modelli AI restano caricati per sempre – MEDIA
- **Dove**: `ai.js:9`, `14-16`, `21-29`, `206`, `244`, `400`: i modelli non vengono mai chiusi (`close()`).
- **Cosa succede**: dopo selfie + foto intera + look + video, nella pagina convivono classificatore, scontorno, persona (16 MB),
  viso e corpo, più il motore wasm (~11 MB). Su telefoni con 2-3 GB di RAM: lentezza e ricariche improvvise.
- **Correzione**: dopo l'analisi del profilo chiudere `persona`, `viso`, `corpo` (`.close()` e variabile a `null`): si usano
  raramente. Tenere aperti solo classificatore e scontorno, che servono a ogni capo.

### 7. Messaggi d'errore sbagliati, nessun tempo massimo, salvataggi muti – MEDIA
- **Dove**: `app.js:437-439`, `522`, `542` (tutti gli errori diventano "controlla la connessione"); `app.js:616`, `696`
  ("c'è spazio libero?" anche quando l'archivio non esiste, es. Firefox in incognito); `app.js:141` (`scrivi` ignora
  l'errore: se localStorage è pieno o bloccato, palette/silhouette/diario "sembrano" salvati ma al riavvio non ci sono).
  Nessun tempo massimo per lo scaricamento dei modelli (`ai.js:10`, `21`).
- **Cosa succede**: con una foto HEIC che il browser non legge, o memoria finita, l'utente controlla la rete inutilmente; con
  rete lenta la clessidra resta per sempre.
- **Correzione**: distinguere l'errore (`e.name`: `QuotaExceededError` → "spazio pieno", `NotSupportedError`/`EncodingError`
  → "formato della foto non letto: prova JPG", nessun IndexedDB → "il browser non permette di salvare: esci
  dall'incognito"); `scrivi` restituisce vero/falso e, se falso, avvisa; timeout di 90 s sul primo caricamento dell'AI.

### 8. Dopo un aggiornamento il telefono può usare file vecchi e nuovi mescolati – MEDIA
- **Dove**: `index.html:110` mette la versione solo su `app.js`; `app.js:428`, `514`, `534`, `665` caricano `./ai.js`
  **senza** versione; `ai.js:6` carica `vision_bundle.mjs` senza versione. GitHub Pages fa tenere i file in cache ~10 minuti.
- **Cosa succede**: per un po' il telefono può avere `app.js` nuovo e `ai.js` vecchio (o viceversa): funzioni che non
  esistono, analisi che falliscono con il messaggio "controlla la connessione".
- **Correzione**: in `app.js` leggere la versione dal proprio indirizzo (`document.currentScript.src`, parametro `v`) e usare
  `import("./ai.js?v=" + V)`. Per i modelli: se cambiano, cambiare anche il nome del file.

### 9. Gli outfit diventano lenti con un armadio grande – MEDIA
- **Dove**: `app.js:223-248` (`outfit`).
- **Cosa succede**: prova **tutte** le combinazioni top × sotto × scarpe, e per ognuna riordina tutti i capispalla ricalcolando
  il punteggio. Con 40 top, 40 sotto e 15 scarpe sono 24.000 combinazioni, ricalcolate a ogni tocco (ogni `mostra()`), e la
  valigia la richiama per ogni giorno. Su telefoni lenti: blocchi di secondi.
- **Correzione**: tenere solo i migliori ~8 capi per categoria (per stile/palette/occasione) prima di combinarli; scegliere il
  capospalla una volta sola per base; ricordare il risultato finché armadio, occasione, stile e meteo non cambiano.

### 10. Doppio tocco su "Togli dall'armadio" fa sparire un altro capo – MEDIA
- **Dove**: `app.js:710-714`.
- **Cosa succede**: se si conferma due volte prima che finisca la prima cancellazione, la seconda trova `indexOf = -1` e
  `MIEI.splice(-1, 1)` toglie dallo schermo **l'ultimo capo dell'armadio** (non dall'archivio: riappare al riavvio). Confusione.
- **Correzione**: disabilitare il pulsante al primo tocco; `var i = MIEI.indexOf(c); if (i >= 0) MIEI.splice(i, 1);`.
  Stessa idea (flag "occupato") per evitare due analisi video/foto contemporanee (vedi punto 13).

### 11. Dati salvati vecchi o diversi possono lasciare la schermata bianca – MEDIA
- **Dove**: `app.js:371` (`STAGIONI[A.stagione].frase`), `386` (`SILHOUETTE[S.forma].nome`), `436`, `213`, `216`, `331`,
  `706-707` (`c.occ`, `c.stili` usati senza controlli), `125` (ordinamento su `creato`), `193` (`FORME[c.forma]`).
  `mostra()` (`803-807`) non ha protezioni.
- **Cosa succede**: se in una versione futura si rinomina una forma o una stagione (es. "ovale" → "mela"), o un capo vecchio
  non ha `occ`, `stili`, `forma` o `creato`, la pagina Profilo o Armadio va in errore e resta vuota. (I capi senza `tipo` invece
  sono già gestiti: `nomeTipo`, riga 94.)
- **Correzione**: una funzione `normalizza(capo)` in `caricaMiei` che mette i valori mancanti (`occ` da `OCC_BASE`, `stili`
  `["casual"]`, `forma` da `FORMA_CAT`, `tipo` da `TIPO_BASE`, `creato` 0); al caricamento del profilo scartare stagioni/forme
  sconosciute; `try/catch` in `mostra()` con un messaggio "qualcosa non va, ricarica".

### 12. A volte si salva la foto originale intera, con la posizione GPS – BASSA/MEDIA (privacy e spazio)
- **Dove**: `app.js:664` (`st.foto = file`) e `668` (la versione ridotta arriva solo se `ai.js` si carica e la conversione
  è finita).
- **Cosa succede**: senza rete per l'AI, con un errore, o se si tocca "Salva" subito, nell'archivio finisce la foto originale
  (3-10 MB, con i metadati EXIF che possono contenere **la posizione GPS** dello scatto). Riempie lo spazio molto prima.
- **Correzione**: rimpicciolire sempre la foto con un canvas **dentro `app.js`** (senza aspettare l'AI); disabilitare "Salva"
  finché la versione ridotta non è pronta. Il canvas toglie anche i metadati.

### 13. Le analisi continuano anche dopo aver chiuso il foglio – BASSA
- **Dove**: `app.js:511-523`, `529-543`, `425-440`.
- **Cosa succede**: chiudendo il foglio, l'analisi (soprattutto il video) continua in sottofondo e consuma batteria e memoria;
  se l'utente ne avvia un'altra, le due si sommano (rischio crash, vedi punto 2).
- **Correzione**: un "annulla" (variabile controllata tra un fotogramma e l'altro in `scansionaVideo`) e un flag globale che
  impedisce due analisi insieme.

### 14. File grandi o non leggibili: attese lunghe o crash – BASSA
- **Dove**: `ai.js:98` (`createImageBitmap` decodifica la foto a piena risoluzione prima di ridurla: una foto da 48 MP occupa
  ~190 MB); `ai.js:308-313` (`aspetta` ascolta solo l'evento atteso, non `error`: un video non leggibile fa aspettare 20 s;
  in caso di tempo scaduto il "listener" non viene tolto).
- **Correzione**: dove supportato passare `resizeWidth/resizeHeight` a `createImageBitmap`; in `aspetta` ascoltare anche
  `error` e togliere sempre il listener.

### 15. Ricerca città: risultati mescolati con tocchi veloci – BASSA
- **Dove**: `app.js:768-779`.
- **Cosa succede**: due ricerche rapide (Invio + "Cerca") → arrivano due risposte e i risultati si sommano o si
  sovrappongono (prima "Cerco…" poi l'elenco vecchio). I caratteri strani invece sono gestiti bene (`encodeURIComponent`
  alla riga 726, `esc` alle righe 774, 302, 304, 349, 732, 753-754).
- **Correzione**: un contatore di ricerca: si mostrano solo i risultati dell'ultima richiesta.

**Fuori classifica (funzioni, non robustezza)**: "♡ Salva" sugli outfit (`app.js:846`) cambia solo la scritta, non salva
niente; i campi "Altezza" e "Taglia" del profilo (`app.js:400-401`) non vengono salvati. L'utente può pensare che siano salvati.

**Cose già fatte bene**: `leggi`/`scrivi` protetti da `try` (localStorage bloccato non blocca l'app); IndexedDB assente →
si vedono gli esempi invece di un errore; pulsanti "Salva" disabilitati durante il salvataggio (righe 599, 693);
città e testo della valigia passano da `esc()`; meteo senza rete → resta l'ultimo salvato; caricamento dei modelli che, se
fallisce, si può riprovare (le promesse in cache vengono azzerate in caso di errore, `ai.js:10`, `15`, `28`).

## 2. Privacy

### Foto di sé: verificato, non vengono salvate né inviate ✅
- **Selfie e foto intera** (`app.js:418-440` → `ai.js:205-278`): la foto diventa un canvas in memoria, viene analizzata e poi
  abbandonata. In `fitmood.profilo` finiscono solo i risultati: stagione, sottotono, contrasto, **tre colori** (pelle, capelli,
  occhi) e tre numeri (spalle/vita/fianchi). Sono comunque dati personali: vanno detti nell'informativa.
- **Foto del look** (`app.js:511-523` → `ai.js:399-435`): si salvano solo i ritagli dei vestiti (pixel classificati come
  "vestiti", il resto trasparente); nel diario si salva solo `foto: true`, non la foto.
- **Rete**: l'unica chiamata verso l'esterno è `fetch` verso Open-Meteo (`app.js:144`, con città o coordinate). La libreria
  MediaPipe (`ai/vision_bundle.mjs`) scarica i modelli solo dall'indirizzo del sito stesso (`modelAssetPath` = `sito/ai/`);
  nessun indirizzo esterno nel pacchetto, nessuna statistica, nessun font Google. ✅
- GitHub Pages e Open-Meteo vedono comunque l'**indirizzo IP** del telefono (normale per ogni sito): va scritto nell'informativa.

### Cosa manca o va migliorato
1. **"Cancella tutto" incompleto** (punto 3 sopra): restano `fitmood.citta` (con le coordinate se si è usata la posizione) e
   `fitmood.meteo`; se IndexedDB fallisce non si cancella nulla. Il messaggio di conferma non nomina diario e città.
2. **Foto originale con GPS** che può finire nell'archivio (punto 12).
3. **Foto di capi che contengono persone**: se si fotografa un capo indossato, o nel video passa una persona, e lo scontorno non
   riesce, si salva l'immagine intera (`ai.js:170`) con l'eventuale viso. L'utente la vede prima di salvare, ma conviene dirlo
   ("controlla che nella foto non ci siano persone").
4. **Errori di segmentazione nel look**: se il modello scambia mani o capelli per "vestiti", piccoli pezzi di corpo possono
   finire nel ritaglio. Rischio basso, l'utente vede l'anteprima.
5. **Manca una pagina "Informativa privacy"** (cosa resta sul telefono, cosa va a Open-Meteo, IP a GitHub/Open-Meteo, come
   cancellare). Serve prima di aprire l'app al pubblico e prima del Premium.
