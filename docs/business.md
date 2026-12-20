# FitMood AI – Documento di business

*Giovanna (project manager), dicembre 2026. Basato su `docs/idea.md`, `CLAUDE.md` e sul codice di `sito/` (fasi 1-3 fatte).*

## 1. Sintesi
FitMood AI è un personal stylist digitale nel telefono, aperto da un link (niente app da installare).
L'utente cataloga il proprio armadio (foto, galleria, a mano o video), scopre la propria palette (armocromia) e la propria
silhouette, e riceve ogni giorno outfit fatti **con i capi che possiede**, adatti a occasione, stile e meteo vero.
Ricorda cosa ha indossato (diario dei look) e prepara la valigia per un viaggio.

## 2. Target
- Chi fa fatica ad abbinare i vestiti o "non ha niente da mettere" con l'armadio pieno.
- Appassionate/i di moda, studenti, professionisti, content creator.
- Chi vuole comprare meno e meglio (sostenibilità, risparmio).
- Donne e uomini di età diverse; uso principalmente da smartphone.

## 3. Proposta di valore
- **Usa quello che hai**: outfit generati solo dai capi dell'utente, con la spiegazione del perché funzionano.
- **Su misura**: colori della propria stagione armocromatica e consigli per la propria silhouette (scelti a mano o calcolati da foto).
- **Pratico ogni giorno**: meteo vero della propria città, "Lo indosso", foto del look di oggi, valigia per il viaggio.
- **Privacy prima di tutto**: le foto di sé si analizzano sul telefono e si buttano; i dati restano solo sul telefono; "Cancella tutti i miei dati" sempre disponibile.
- **Gratis e veloce**: niente registrazione, niente installazione.

## 4. Modello di business (proposta, fase 5)
| Fonte | Cosa | Note |
|---|---|---|
| Freemium | Armadio, outfit del giorno, meteo, armocromia e silhouette di base gratis | Base per crescere |
| Premium (abbonamento) | Proposte illimitate, valigia lunga, analisi avanzate, collage/prova virtuale, backup online | Richiede account (Supabase) |
| Affiliazioni | Commissione sui capi mancanti suggeriti (shopping intelligente, fase 4) | Rende l'uso commerciale → vedi rischi |
| Partnership | Negozi e brand di moda | Dopo una base utenti |
| Crediti AI | Prove virtuali / generazioni extra | Solo se un giorno si usano servizi a pagamento |

## 5. Vincolo costo zero
- Nessun servizio di AI a pagamento: l'AI gira nel browser (MediaPipe, Apache 2.0, ~25 MB scaricati alla prima foto).
- Outfit da regole di stile, non da un modello generativo.
- Sito statico su GitHub Pages; dati in IndexedDB/localStorage del telefono; niente server né account per ora.
- Meteo Open-Meteo gratuito senza chiave. Prova virtuale = collage dei capi (non simulazione realistica).

## 6. Rischi
| Rischio | Impatto | Mitigazione |
|---|---|---|
| Privacy delle foto (selfie, foto intere = dati personali delicati) | Alto: fiducia e GDPR | Analisi sul telefono, foto di sé mai salvate, cancellazione totale, testo privacy chiaro. Prima degli account serve informativa GDPR. |
| Open-Meteo gratuito solo per uso **non commerciale** | Alto quando arrivano Premium/affiliazioni | Passare al piano a pagamento di Open-Meteo o a un altro servizio prima di guadagnare; citare "Open-Meteo.com" (CC BY 4.0). |
| AI indicativa (stagione, silhouette, categoria, colore possono sbagliare; luce e foto contano) | Medio: delusione, consigli sbagliati | Sempre "risultato indicativo", scelta manuale possibile, l'utente controlla prima di salvare. |
| Dati solo sul telefono | Medio: cambio telefono o pulizia browser = armadio perso | Account/backup online (Supabase gratuito) in futuro. |
| Peso dei modelli (25 MB) e telefoni lenti | Medio | Download solo alla prima foto, poi cache. |
| Limiti dei piani gratuiti (GitHub Pages, Supabase) | Basso-medio | Monitorare l'uso. |

## 7. Metriche di successo
- **Attivazione**: % di nuovi utenti che aggiungono almeno 5 capi propri nella prima settimana.
- **Profilo**: % di utenti con stagione e silhouette impostate.
- **Uso quotidiano**: utenti attivi a settimana; "Lo indosso" / foto del look per utente a settimana.
- **Valore outfit**: % di outfit del giorno accettati ("Lo indosso") rispetto a "Un altro".
- **Ritorno**: utenti che tornano dopo 7 e 30 giorni.
- **Fiducia**: segnalazioni privacy = 0; uso di "Cancella tutti i miei dati" (da osservare).
- **Futuro (fase 4-5)**: clic su capi suggeriti, conversione a Premium, ricavi da affiliazione.

*Nota: oggi l'app non raccoglie statistiche (nessun servizio di analisi). Per misurare queste metriche servirà uno strumento rispettoso della privacy, da decidere.*
