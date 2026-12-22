# FitMood AI – Il tuo armadio. Infiniti outfit.

Un **personal stylist digitale nel telefono**: fotografi i tuoi vestiti, l'app li riconosce e ti propone outfit con quello
che hai già, adatti all'occasione, al meteo e ai colori che ti valorizzano (armocromia) e alla tua silhouette.

- 📱 **Apri l'app**: https://elisaa88.github.io/fitmood-ai/ (meglio dal telefono)
- 🧪 **Dashboard delle prove automatiche**: https://elisaa88.github.io/fitmood-ai/prove/

## In breve
- È un **sito web** (HTML, CSS, JavaScript), senza server e senza account, pubblicato gratis su GitHub Pages.
- L'**AI gira nel telefono**: modelli open source MediaPipe (Apache 2.0) che scontornano i capi, suggeriscono la categoria,
  leggono pelle/occhi/capelli (armocromia) e le proporzioni del corpo (silhouette). Gli outfit nascono da regole di stile.
- **Privacy**: capi e foto restano solo nel telefono; le foto di sé si analizzano e si buttano. "Cancella tutti i miei
  dati" e la copia di sicurezza su file sono nel Profilo.
- **Costo zero**: nessun servizio a pagamento. Il meteo viene da [Open-Meteo.com](https://open-meteo.com) (gratis per uso non commerciale).

Cosa fa oggi: armadio con foto, galleria, inserimento a mano o **video** (un capo alla volta), **modifica** e rimozione dei
capi; outfit del giorno con il meteo vero; outfit per occasione e stile, preferiti; **valigia** con le previsioni;
**look di oggi** da una foto vestita e diario dei look; profilo con armocromia e silhouette (calcolate o scelte a mano).

## Struttura delle cartelle
```
sito/                 l'app pubblicata
  index.html          pagina e stile
  app.js              l'app (schermate, armadio, outfit, meteo, valigia, diario, profilo)
  ai.js               analisi di foto e video
  ai/                 MediaPipe: libreria, WebAssembly e 5 modelli
  fonts/              caratteri Fraunces e Manrope
tester/               prove automatiche (Gherkin + Cucumber-JS + Playwright) — guida in tester/README.md
  features/           7 batterie di scenari (avvio, armadio, outfit, meteo-valigia, profilo, privacy, ai)
  steps/              il codice dietro ogni frase degli scenari
  dati/               foto di prova (selfie e foto intera, Apache 2.0)
.github/workflows/    sito.yml: prove → dashboard → pubblicazione → semaforo
docs/                 documenti di progetto
```

## Provare l'app e le prove sul computer
Serve **Node 22** o più recente.

```bash
# l'app in locale (poi apri http://127.0.0.1:8080/)
node tester/server.js 8080

# le prove: la prima volta
cd tester
npm ci
npx playwright install chromium

# poi, sempre da tester/
node esegui-bdd.js                       # tutte le prove (qualche minuto)
node esegui-bdd.js --tag @fumo           # le 8 prove essenziali (oppure: npm run test:fumo)
node esegui-bdd.js --batteria armadio    # una sola batteria
node esegui-bdd.js B18,B24 --vedi        # prove precise, guardando il browser
node dashboard.js risultati.json - prove-out   # la dashboard in prove-out/index.html
```

Su GitHub la pipeline parte da sola a ogni modifica di `sito/` o `tester/`, ogni notte (giro completo) e a mano da
**Actions → "Prove e pubblicazione del sito" → Run workflow**. Il sito si pubblica anche se una prova fallisce; il
semaforo dell'esecuzione diventa rosso.

## Documenti
| Documento | Cosa c'è |
|---|---|
| [`docs/stato-progetto.md`](docs/stato-progetto.md) | **da leggere per primo**: cosa è fatto, cosa è in sospeso, come riprendere |
| [`docs/idea.md`](docs/idea.md) | l'idea completa del prodotto |
| [`docs/business.md`](docs/business.md) | modello di business |
| [`docs/requisiti.md`](docs/requisiti.md) | requisiti e criteri di accettazione (AC) |
| [`docs/tracciabilita.md`](docs/tracciabilita.md) | quale prova copre quale requisito |
| [`docs/architettura/architettura.md`](docs/architettura/architettura.md) | scheda tecnica con i diagrammi |
| [`docs/architettura/decisioni.md`](docs/architettura/decisioni.md) | registro delle decisioni (ADR) |
| [`docs/architettura/revisione-robustezza.md`](docs/architettura/revisione-robustezza.md) | revisione di robustezza e privacy |
| [`tester/README.md`](tester/README.md) | come sono fatte e come si leggono le prove |
| [`CLAUDE.md`](CLAUDE.md) | regole del progetto per chi lavora con Claude |

## Licenze di terze parti
MediaPipe (Apache 2.0, `sito/ai/LICENSE-mediapipe.txt`), Fraunces e Manrope (SIL OFL, `sito/fonts/`),
dati meteo Open-Meteo.com (CC BY 4.0).
