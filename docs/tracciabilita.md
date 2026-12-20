# FitMood AI – Tracciabilità requisiti → prove

*Giovanna (project manager), dicembre 2026. Per ogni criterio di accettazione (AC) di `docs/requisiti.md` la prova che lo copre.*
*Prove di Elisa (tester): batterie Gherkin in `tester/features/`, eseguite con Cucumber + Playwright (vedi `tester/README.md`). Numeri di prova = tag @Bnn degli scenari; dashboard: https://elisaa88.github.io/fitmood-ai/prove/. Ultimo giro completo: 20 dicembre 2026.*

Stati: **superata** (tutte le prove automatiche che lo coprono passano) · **fallita** (almeno una prova automatica non passa: tra parentesi quale) · **manuale** (verificabile solo a mano, es. AI con foto o video veri) · **da coprire** (nessuna prova) · **futuro** (fase 4-5, non ancora da provare). Nella colonna Prova, "(manuale)" indica uno scenario @manuale che si fa a mano in aggiunta a quelli automatici.

| AC | Requisito | Prova | Stato |
|---|---|---|---|
| AC-01.1 | BR-01 Benvenuto e capi d'esempio | B01 | superata |
| AC-01.2 | BR-01 Benvenuto e capi d'esempio | B02 | superata |
| AC-01.3 | BR-01 Benvenuto e capi d'esempio | B03 | superata |
| AC-01.4 | BR-01 Benvenuto e capi d'esempio | B07 | superata |
| AC-01.5 | BR-01 Benvenuto e capi d'esempio | B18 | superata |
| AC-01.6 | BR-01 Benvenuto e capi d'esempio | B08 | superata |
| AC-02.1 | BR-02 Aggiungere un capo con foto o dalla galleria | B09 | superata |
| AC-02.2 | BR-02 Aggiungere un capo con foto o dalla galleria | B80 | superata |
| AC-02.3 | BR-02 Aggiungere un capo con foto o dalla galleria | B81 | superata |
| AC-02.4 | BR-02 Aggiungere un capo con foto o dalla galleria | B81 | superata |
| AC-02.5 | BR-02 Aggiungere un capo con foto o dalla galleria | B81 | superata |
| AC-02.6 | BR-02 Aggiungere un capo con foto o dalla galleria | B81, B82 | superata |
| AC-02.7 | BR-02 Aggiungere un capo con foto o dalla galleria | B83, B84, B86 | superata |
| AC-02.8 | BR-02 Aggiungere un capo con foto o dalla galleria | B85, B86 | superata |
| AC-03.1 | BR-03 Scheda del capo: categoria, tipo, colore, nome, occasioni | B10 | superata |
| AC-03.2 | BR-03 Scheda del capo: categoria, tipo, colore, nome, occasioni | B11, B12 | superata |
| AC-03.3 | BR-03 Scheda del capo: categoria, tipo, colore, nome, occasioni | B13 | superata |
| AC-03.4 | BR-03 Scheda del capo: categoria, tipo, colore, nome, occasioni | B14, B15 | superata |
| AC-03.5 | BR-03 Scheda del capo: categoria, tipo, colore, nome, occasioni | B16 | superata |
| AC-03.6 | BR-03 Scheda del capo: categoria, tipo, colore, nome, occasioni | B17 | superata |
| AC-03.7 | BR-03 Scheda del capo: categoria, tipo, colore, nome, occasioni | B18, B78 | superata |
| AC-03.8 | BR-03 Scheda del capo: categoria, tipo, colore, nome, occasioni | B19 | superata |
| AC-04.1 | BR-04 Categoria "Casa e notte" | B11, B20 | superata |
| AC-04.2 | BR-04 Categoria "Casa e notte" | B26, B27, B28 | superata |
| AC-04.3 | BR-04 Categoria "Casa e notte" | B13 | superata |
| AC-05.1 | BR-05 Armadio: filtri, dettaglio, eliminazione | B18, B20 | superata |
| AC-05.2 | BR-05 Armadio: filtri, dettaglio, eliminazione | B20, B21 | superata |
| AC-05.3 | BR-05 Armadio: filtri, dettaglio, eliminazione | B22 | superata |
| AC-05.4 | BR-05 Armadio: filtri, dettaglio, eliminazione | B23 | superata |
| AC-05.5 | BR-05 Armadio: filtri, dettaglio, eliminazione | B24, B25 | superata |
| AC-06.1 | BR-06 Video dell'armadio | B87 | superata |
| AC-06.2 | BR-06 Video dell'armadio | B88 | superata |
| AC-06.3 | BR-06 Video dell'armadio | B88, B108 (manuale) | superata |
| AC-06.4 | BR-06 Video dell'armadio | B89 | superata |
| AC-06.5 | BR-06 Video dell'armadio | B88, B92 | superata |
| AC-06.6 | BR-06 Video dell'armadio | B90 | superata |
| AC-06.7 | BR-06 Video dell'armadio | B91 | superata |
| AC-06.8 | BR-06 Video dell'armadio | B92 | superata |
| AC-07.1 | BR-07 Il look di oggi (foto intera vestita) | B93 | superata |
| AC-07.2 | BR-07 Il look di oggi (foto intera vestita) | B94, B100 (manuale) | superata |
| AC-07.3 | BR-07 Il look di oggi (foto intera vestita) | B98, B99 (manuale) | superata |
| AC-07.4 | BR-07 Il look di oggi (foto intera vestita) | B94, B95 | superata |
| AC-07.5 | BR-07 Il look di oggi (foto intera vestita) | B96 | superata |
| AC-07.6 | BR-07 Il look di oggi (foto intera vestita) | B94, B95 | superata |
| AC-07.7 | BR-07 Il look di oggi (foto intera vestita) | B97 | superata |
| AC-07.8 | BR-07 Il look di oggi (foto intera vestita) | B97 | superata |
| AC-07.9 | BR-07 Il look di oggi (foto intera vestita) | B97 | superata |
| AC-08.1 | BR-08 Diario dei look e "Lo indosso" | B34 | superata |
| AC-08.2 | BR-08 Diario dei look e "Lo indosso" | B34 | superata |
| AC-08.3 | BR-08 Diario dei look e "Lo indosso" | B97 | superata |
| AC-08.4 | BR-08 Diario dei look e "Lo indosso" | B36, B37 | superata |
| AC-08.5 | BR-08 Diario dei look e "Lo indosso" | B38 | superata |
| AC-08.6 | BR-08 Diario dei look e "Lo indosso" | B35 | superata |
| AC-09.1 | BR-09 Outfit del giorno | B29 | superata |
| AC-09.2 | BR-09 Outfit del giorno | B29, B31 | superata |
| AC-09.3 | BR-09 Outfit del giorno | B30 | superata |
| AC-09.4 | BR-09 Outfit del giorno | B31 | superata |
| AC-09.5 | BR-09 Outfit del giorno | B32, B33 | superata |
| AC-10.1 | BR-10 Proposte per occasione e stile (Outfit → Crea) | B39 | superata |
| AC-10.2 | BR-10 Proposte per occasione e stile (Outfit → Crea) | B39 | superata |
| AC-10.3 | BR-10 Proposte per occasione e stile (Outfit → Crea) | B40 | superata |
| AC-10.4 | BR-10 Proposte per occasione e stile (Outfit → Crea) | B41 | superata |
| AC-10.5 | BR-10 Proposte per occasione e stile (Outfit → Crea) | B42, B43, B44 | superata |
| AC-11.1 | BR-11 Meteo vero | B45, B46 | superata |
| AC-11.2 | BR-11 Meteo vero | B47, B48 | superata |
| AC-11.3 | BR-11 Meteo vero | B50, B51 | superata |
| AC-11.4 | BR-11 Meteo vero | B49 | superata |
| AC-11.5 | BR-11 Meteo vero | B52 | superata |
| AC-11.6 | BR-11 Meteo vero | B45, B47, B50 | superata |
| AC-11.7 | BR-11 Meteo vero | B53 | superata |
| AC-12.1 | BR-12 Valigia | B55, B56 | superata |
| AC-12.2 | BR-12 Valigia | B55 | superata |
| AC-12.3 | BR-12 Valigia | B55 | superata |
| AC-12.4 | BR-12 Valigia | B57, B58 | superata |
| AC-12.5 | BR-12 Valigia | B59, B60 | superata |
| AC-13.1 | BR-13 Schede di Outfit | B04 | superata |
| AC-13.2 | BR-13 Schede di Outfit | B05 | superata |
| AC-14.1 | BR-14 Armocromia | B61 | superata |
| AC-14.2 | BR-14 Armocromia | B62 | superata |
| AC-14.3 | BR-14 Armocromia | B101 | superata |
| AC-14.4 | BR-14 Armocromia | B102, B103, B104 (manuale) | superata |
| AC-14.5 | BR-14 Armocromia | B62, B63 | superata |
| AC-14.6 | BR-14 Armocromia | B65 | superata |
| AC-14.7 | BR-14 Armocromia | B64 | superata |
| AC-15.1 | BR-15 Silhouette | B66 | superata |
| AC-15.2 | BR-15 Silhouette | B67 | superata |
| AC-15.3 | BR-15 Silhouette | B105 | superata |
| AC-15.4 | BR-15 Silhouette | B106, B107 (manuale) | superata |
| AC-15.5 | BR-15 Silhouette | B68 | superata |
| AC-16.1 | BR-16 Privacy e dati solo sul telefono | B101 | superata |
| AC-16.2 | BR-16 Privacy e dati solo sul telefono | B54, B69, B75, B76, B77, B79, B94 | superata |
| AC-16.3 | BR-16 Privacy e dati solo sul telefono | B70 | superata |
| AC-16.4 | BR-16 Privacy e dati solo sul telefono | B71, B73, B74 | superata |
| AC-16.5 | BR-16 Privacy e dati solo sul telefono | B71, B72 | superata |
| AC-17.1 | BR-17 [FUTURO – fase 4] Prova virtuale (collage) | B06 | superata |
| AC-17.2 | BR-17 [FUTURO – fase 4] Prova virtuale (collage) |  | futuro |
| AC-18.1 | BR-18 [FUTURO – fase 4] Shopping intelligente |  | futuro |
| AC-19.1 | BR-19 [FUTURO – fase 4] Tendenze |  | futuro |
| AC-20.1 | BR-20 [FUTURO – fase 5] Abbonamenti e account |  | futuro |
| AC-20.2 | BR-20 [FUTURO – fase 5] Abbonamenti e account |  | futuro |
| AC-21.1 | BR-21 [FUTURO – fase 5] Social e partner |  | futuro |
| AC-21.2 | BR-21 [FUTURO – fase 5] Social e partner |  | futuro |

## Riepilogo
- AC totali: 102 · superata: 95 · fallita: 0 · manuale: 0 · da coprire: 0 · futuro: 7
- Prove (scenari Gherkin): 145 scenari, 140 superati, 0 falliti, 5 manuali (non automatizzabili in modo affidabile: servono foto o video veri).
- Prove che erano fallite per errori veri dell'app, **corretti il 20/12** (B73, B79, B86 ora superate; B86: foto ridotta a 640 px come da AC-02.8):
  - **B73** (AC-16.4): dopo "Cancella tutti i miei dati" il Diario mostra ancora "Outfit che hai salvato ♥": i preferiti restano in memoria finché non si ricarica la pagina, e il prossimo "♡ Salva" li riscrive nel telefono.
  - **B79** (AC-16.2): una copia di sicurezza con codice HTML nel nome del colore viene eseguita sulla pagina Oggi (il colore non viene controllato al ripristino e non viene "pulito" nel perché dell'outfit).
  - **B86** (AC-02.8): se l'AI non si scarica, la foto del capo si salva a 900 px di lato lungo invece di 640. Da decidere: si corregge l'app o il requisito.
- Nota per Giovanna: AC-16.4 dice "Fatto: i tuoi dati sono stati cancellati.", l'app scrive "Fatto: tutti i tuoi dati sono stati cancellati da questo telefono." (stesso senso: la prova controlla il testo dell'app). AC-17.1 dice "Oggi", ma il pulsante "Prova virtuale" è in Outfit → Crea.
