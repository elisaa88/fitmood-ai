# FitMood AI – regole del progetto (punto di partenza per una sessione nuova)

"FitMood AI – Il tuo armadio. Infiniti outfit.": personal stylist digitale nel telefono. Sito statico, l'AI gira nel browser.
- App: https://elisaa88.github.io/fitmood-ai/ · Dashboard delle prove: https://elisaa88.github.io/fitmood-ai/prove/
- **Stato e cose in sospeso: `docs/stato-progetto.md`** (leggilo per primo). Architettura: `docs/architettura/architettura.md`.

## Con l'utente
- Parla SEMPRE in italiano, in modo semplice: l'utente non programma, ma fa la tester di mestiere e vuole imparare
  (spiega le scelte, non fare solo tu). Guidala un passo alla volta; per azioni sue (GitHub…) spiega dove toccare e
  chiedi uno screenshot se si blocca.
- Le prove si scrivono e si eseguono SOLO quando lo chiede lei: consumano token. Dopo una modifica fai solo il controllo
  veloce della sintassi: `node --check sito/app.js` (per `ai.js`, che è un modulo: `node --check --input-type=module < sito/ai.js`).
- Agenti SOLO su richiesta: tester "Elisa" `.claude/agents/tester.md` (prove in `tester/`), project manager "Giovanna"
  `.claude/agents/project-manager.md` (documenti in `docs/`), architetto "Donato" `.claude/agents/architetto.md` (`docs/architettura/`).

## Vincoli
- **Nessun servizio a pagamento.** AI = MediaPipe open source nel telefono; outfit = regole di stile. Niente prova
  virtuale realistica: in Fase 4 un collage.
- **Privacy**: le foto di sé (selfie, foto intera, look) si analizzano nel telefono e si buttano, mai salvate né inviate;
  si salvano solo i risultati. Capi e foto ridotte (640 px, senza GPS) SOLO nel telefono. "Cancella tutto" sempre disponibile.
  Niente account per ora (Supabase gratuito solo se servirà, Fase 5).
- **Meteo**: Open-Meteo (senza chiave, CC BY 4.0, citare "Open-Meteo.com"), riceve solo città/coordinate. Gratis SOLO per
  uso NON commerciale: con Premium o affiliazioni serve il piano a pagamento o un altro servizio. Città predefinita Salerno.
- Stile: minimal, elegante, prima il telefono. Colori #181818 #F7F4EE #D9C3A8 #A3AA97 #FFFFFF. Fraunces (titoli) e
  Manrope (testo) salvati in `sito/fonts/`, niente Google Fonts.

## Dove sta cosa
| Percorso | Cosa |
|---|---|
| `sito/index.html`, `sito/app.js` | l'app (sezioni `/* ---------- nome ---------- */`, usate dall'analisi d'impatto) |
| `sito/ai.js`, `sito/ai/` | analisi foto/video; MediaPipe 0.10.35: `scontorno.tflite`, `classificatore.tflite` (capi), `persona.tflite`, `viso.task`, `corpo.task` (profilo e look) |
| IndexedDB `fitmood` / `capi` | i capi con le foto |
| localStorage | `fitmood.citta`, `fitmood.meteo`, `fitmood.profilo` (armocromia, silhouette, misure), `fitmood.look` (diario), `fitmood.preferiti` |
| `tester/` | prove di Elisa: 7 batterie Gherkin (`features/`), step (`steps/`), `esegui-bdd.js`, `impatto.js` + `batterie.json`, `dashboard.js`, `server.js` — guida in `tester/README.md` |
| `.github/workflows/sito.yml` | pipeline: prove → dashboard → pubblica (anche se fallisce) → semaforo; notte 01:23 UTC; solo su `sito/`, `tester/`, workflow |
| `docs/` | idea, business, requisiti (AC), tracciabilità, stato del progetto; `docs/architettura/` architettura, decisioni (ADR), revisione |

Se aggiungi una sezione a `app.js`, aggiungila anche in `tester/batterie.json` (chiave `"codice"`).

## Comandi in locale (Node 22+)
```
cd tester && npm ci && npx playwright install chromium   # solo la prima volta
node tester/server.js 8080                               # app su http://127.0.0.1:8080/
cd tester && node esegui-bdd.js > giro.txt 2>&1          # tutte le prove (solo su richiesta!)
cd tester && node esegui-bdd.js --tag @fumo              # le 8 prove essenziali (= npm run test:fumo)
cd tester && node esegui-bdd.js --batteria armadio       # una batteria; B18,B24 = prove precise; --vedi = browser visibile
cd tester && node dashboard.js risultati.json - prove-out   # dashboard locale in tester/prove-out/index.html
```

## Fasi
1 prototipo ✅ · 2 armadio con foto + outfit ✅ · 3 armocromia, silhouette, video dell'armadio, look di oggi ✅
(+ copia di sicurezza, preferiti, modifica capo) · 4 collage, shopping, tendenze · 5 abbonamenti, social, partner, account.
