# Prove automatiche di FitMood AI

Qui ci sono le prove di Elisa: **batterie** di scenari scritti in **Gherkin** (Given / When / Then) che un browser
vero (Chromium, grande come un telefono: 390 × 844) esegue da solo sul sito in `sito/`.
Strumenti: **Cucumber-JS** (legge gli scenari) e **Playwright** (muove il browser). Tutto gratuito.

## Cosa c'è in questa cartella

| File / cartella | A cosa serve |
|---|---|
| `features/*.feature` | gli scenari, uno file per batteria: `avvio`, `armadio`, `outfit`, `meteo-valigia`, `profilo`, `privacy`, `ai` |
| `steps/*.steps.js` | le *step definition*: il codice che fa davvero ogni frase degli scenari |
| `steps/mondo.js` | il "mondo" di ogni scenario (telefono nuovo, meteo finto…) e gli hook prima/dopo |
| `steps/aiuti.js` | strumenti comuni: sito di prova, rete finta, dati nel telefono, foto e video sintetici |
| `dati/` | le due foto di prova di MediaPipe (selfie e foto intera), vedi `dati/README.md` |
| `server.js` | piccolo server che serve `sito/` sul computer |
| `esegui-bdd.js` | lancia le prove e scrive `risultati.json` |
| `batterie.json`, `impatto.js`, `catalogo.js` | quali file toccano quali batterie (per far girare solo quelle toccate) |
| `dashboard.js` | crea la pagina dei risultati (pubblicata su https://elisaa88.github.io/fitmood-ai/prove/) |

## Lanciarle sul computer

Serve Node 22 o più recente. La prima volta, dalla cartella `tester/`:

```
npm ci
npx playwright install chromium
```

Poi, sempre da `tester/`:

| Cosa voglio | Comando |
|---|---|
| tutte le prove (circa 2 minuti) | `node esegui-bdd.js` |
| una batteria | `node esegui-bdd.js --batteria armadio` |
| le prove con un tag | `node esegui-bdd.js --tag @fumo` · `node esegui-bdd.js --tag "@AC-05.5"` |
| una o più prove precise | `node esegui-bdd.js B18,B24` |
| **vedere il browser** mentre lavora (rallentato) | aggiungi `--vedi`, es. `node esegui-bdd.js B18 --vedi` |

Alla fine si legge un riepilogo: scenari superati, falliti e manuali; per ogni prova fallita c'è la frase che non è
passata e il perché (es. `Then il nome del capo è "Camicia rossa" → Il nome è «Camicia rosso»…`).
Il risultato completo è in `risultati.json`; per vedere la dashboard sul computer:
`node dashboard.js risultati.json - prove-out` e apri `prove-out/index.html`.

Consiglio: scrivi l'uscita in un file invece di guardarla scorrere, es. `node esegui-bdd.js > giro.txt 2>&1`.

## Com'è fatta una feature

```gherkin
@armadio                                   ← la batteria (un tag per file)
Feature: Il mio armadio

  @B24 @fumo @AC-05.5                      ← numero di prova, "gira sempre", criterio di Giovanna
  Scenario: Confermando, il capo viene tolto dall'armadio e dal telefono
    Given nell'armadio ci sono i miei capi:            ← Data Table: i dati di partenza
      | nome           | tipo      | colore |
      | Camicia rossa  | Camicia   | rosso  |
      | Pantaloni neri | Pantaloni | nero   |
    And l'app è aperta sulla pagina "Armadio"
    And ha aperto il dettaglio di "Camicia rossa"
    And alla domanda di conferma risponderà "OK"
    When tocca il pulsante "Togli dall'armadio"        ← UNA sola azione
    Then compare l'avviso "Tolto dall'armadio"
    And nel telefono restano solo i capi "Pantaloni neri"
```

Regole che usiamo:
- parole chiave in **inglese** (Feature, Scenario, Given, When, Then, And), frasi in **italiano**;
- **un solo When** per scenario: i Given preparano, il When è l'azione dell'utente, i Then controllano;
- ogni scenario ha il suo numero **@Bnn** (lo stesso della dashboard e di `docs/tracciabilita.md`),
  i criteri **@AC-x.y** di `docs/requisiti.md` che verifica, e **@fumo** se è tra le 8 prove essenziali che girano sempre;
- **Scenario Outline + Examples** quando lo stesso scenario va provato con dati diversi (es. il nome accordato:
  Camicia + rosso = "Camicia rossa", Pantaloni + nero = "Pantaloni neri"…): ogni riga di Examples è un giro a sé;
- **@manuale** sugli scenari che non si possono automatizzare in modo affidabile (servono foto o video veri):
  non girano, ma compaiono nella dashboard come "da fare a mano" e c'è un commento che spiega perché.

Ogni scenario parte da un **telefono nuovo** (niente capi, niente profilo) con il **meteo finto** a 20° e sereno.
Open-Meteo non viene mai chiamato davvero: le risposte sono finte (città finte: Milano, Milano Marittima,
Milanówek, Parigi, Roma, Salerno). Qualsiasi altra richiesta verso internet viene bloccata e fa fallire lo scenario,
come pure un errore JavaScript dell'app.

## Com'è fatta una step definition

Ogni frase dello scenario corrisponde a una funzione in `steps/`. Le parti tra virgolette diventano `{string}`,
i numeri `{int}`:

```js
// steps/armadio.steps.js
Then("il nome del capo è {string}", async function (nome) {
  const v = await (await this.p()).locator("#nNome").inputValue();   // legge il campo Nome della scheda
  A.assert(v === nome, "Il nome è «" + v + "» invece di «" + nome + "»");   // messaggio chiaro se fallisce
});
```

`this` è il "mondo" dello scenario (`steps/mondo.js`): `this.p()` dà la pagina dell'app (la apre la prima volta),
`this.meteo`, `this.rete`, `this.semi` sono il meteo finto e i dati da mettere nel telefono prima di aprire l'app.
Per scrivere uno scenario nuovo conviene **riusare le frasi che esistono già** (si trovano cercando in `steps/`):
se Cucumber non trova una frase, lo dice e propone lo scheletro della funzione da scrivere.

## Le prove con l'AI

L'AI vera dell'app (MediaPipe, in `sito/ai/`) gira nel browser della prova.
- Le **foto dei capi** sono disegnate dalla prova: la sagoma di una maglietta colorata su fondo chiaro
  (l'AI la scontorna, trova il colore e la riconosce come "Top"); un quadrato verde serve per il caso "non sono sicura".
- Il **video dell'armadio** è registrato dalla prova dal disegno (canvas + MediaRecorder): maglietta rossa ferma,
  immagini che cambiano, maglietta azzurra, di nuovo rossa → l'app deve trovare 2 capi, non 3.
- **Selfie e foto intera** sono le foto di prova di MediaPipe (licenza Apache 2.0), in `dati/`.

## Su GitHub (pipeline)

Il file `.github/workflows/sito.yml` fa tutto da solo a ogni modifica di `sito/` o `tester/`, ogni notte e quando
lo lanci a mano (Actions → "Prove e pubblicazione del sito" → Run workflow):

1. **prove** — `impatto.js` guarda quali file sono cambiati e sceglie le batterie toccate (es. `sito/ai.js` → batteria AI;
   `sito/index.html` o gli step comuni → tutte), più le prove @fumo. Di notte e a mano: tutte.
2. **dashboard** — crea la pagina dei risultati con lo storico degli ultimi 7 giorni.
3. **pubblica** — mette online il sito e la dashboard in `/prove/`, **anche se una prova fallisce**.
4. **semaforo** — diventa **rosso** se almeno una prova è fallita: lo vedi nella lista delle esecuzioni su GitHub.

I file dei risultati restano scaricabili per 7 giorni dalla pagina dell'esecuzione (sezione *Artifacts*).

## Come leggere la dashboard

https://elisaa88.github.io/fitmood-ai/prove/

- **In alto**: il bollino verde "Tutte superate" o rosso con il numero di prove fallite, e quando hanno girato
  (con il link all'esecuzione su GitHub).
- **Riquadri**: scenari automatici, superati, falliti, manuali, requisiti (AC) coperti e durata.
- **Batterie**: una scheda per batteria; il bordo rosso indica prove fallite, quelle tratteggiate sono state saltate
  perché la modifica non le toccava. Toccando una batteria si vedono le sue prove con lo scenario Gherkin
  (aperto da solo se la prova è fallita). "Perché sono state scelte queste batterie" spiega l'analisi d'impatto.
- **Andamento**: una barra per esecuzione degli ultimi 7 giorni (verde superate, rosso fallite).
- **Tutte le prove**: si filtrano per esito (Fallite, Superate, Manuali), per batteria o cercando un numero o un
  requisito (es. `AC-07`). Per una prova fallita, sotto la descrizione c'è in rosso la frase che non è passata e perché.

Quando una prova fallisce: prima si controlla che non sia la prova a essere sbagliata (si rilancia con `--vedi`);
se è l'app, si segnala con numero di prova, cosa succede e cosa ci si aspettava.
