# FitMood AI – Requisiti di business

*Giovanna (project manager), dicembre 2026. Descrivono cosa fa **davvero** oggi l'app (`sito/app.js`, `sito/ai.js`), fasi 1-3.
Le fasi 4-5 sono segnate **[FUTURO]**. Ogni criterio di accettazione (AC) deve poter essere verificato da una prova
(manuale o automatica): la copertura è in `docs/tracciabilita.md`.*

Convenzioni: "i miei capi" = capi aggiunti dall'utente (salvati in IndexedDB del telefono); "capi d'esempio" = 19 capi
preimpostati mostrati finché l'armadio è vuoto. Dove serve l'AI (foto), il risultato è **indicativo**.

---

## BR-01 Benvenuto e capi d'esempio
L'app si presenta e fa capire subito cosa offre, anche senza capi propri.
- **AC-01.1** Dato un telefono senza capi miei, quando apro l'app, allora vedo la schermata di benvenuto con logo, mosaico di 6 capi d'esempio, "Il tuo armadio. Infiniti outfit." e il pulsante "Inizia".
- **AC-01.2** Dato il benvenuto, quando tocco "Inizia", allora vedo la schermata Oggi con la barra in basso (Oggi, Armadio, +, Outfit, Profilo).
- **AC-01.3** Dato almeno un capo mio salvato, quando apro l'app, allora vado direttamente a Oggi senza benvenuto.
- **AC-01.4** Dato un armadio senza capi miei, quando apro Armadio, allora vedo i capi d'esempio, l'etichetta "Esempio" e l'avviso che aggiungendo i miei capi vedrò solo quelli.
- **AC-01.5** Dato che ho salvato il primo capo mio, allora Armadio, outfit e valigia usano solo i miei capi e l'etichetta "Esempio" sparisce.
- **AC-01.6** Dato un capo d'esempio, quando ne apro il dettaglio, allora leggo "Questo è un capo di esempio" e non posso eliminarlo.

## BR-02 Aggiungere un capo con foto o dalla galleria
- **AC-02.1** Quando tocco "+", allora vedo 4 scelte: Scatta una foto, Scegli dalla galleria, Aggiungi a mano, Scansiona l'armadio con un video.
- **AC-02.2** Quando scelgo "Scatta una foto", allora si apre la fotocamera posteriore; con "Scegli dalla galleria" si apre la scelta di un'immagine.
- **AC-02.3** Dopo aver scelto la foto, vedo la scheda "Nuovo capo" con l'anteprima e il messaggio che l'app sta analizzando (la prima volta prepara l'AI, circa 25 MB).
- **AC-02.4** Data una foto di un capo al centro su fondo chiaro, quando l'analisi finisce, allora l'anteprima mostra il capo senza sfondo e il messaggio dice "Sfondo tolto".
- **AC-02.5** Quando l'analisi finisce, allora il colore principale (uno dei 28 colori con nome) è già selezionato e scritto nel messaggio.
- **AC-02.6** Se l'AI è abbastanza sicura, la categoria è già selezionata ("Sembra: …"); altrimenti il messaggio chiede di sceglierla e nessuna categoria è selezionata.
- **AC-02.7** Se l'analisi non riesce (es. AI non scaricabile), allora un messaggio chiede di compilare a mano e la foto viene salvata lo stesso.
- **AC-02.8** La foto salvata è rimpicciolita (lato lungo max 640 px), non l'originale.

## BR-03 Scheda del capo: categoria, tipo, colore, nome, occasioni
- **AC-03.1** Scegliendo "Aggiungi a mano", si apre la scheda "Nuovo capo" con "Nessuna foto".
- **AC-03.2** Le categorie sono: Top, Pantaloni, Gonne, Abiti, Capispalla, Scarpe, Accessori, Casa e notte. Scelta una categoria, compaiono i suoi tipi (es. Top → T-shirt, Camicia, Camicetta, Maglione, Felpa, Canotta, Top) con un tipo base già scelto.
- **AC-03.3** Scelti tipo e colore, il nome si compila da solo accordato al genere: es. Camicia + rosso → "Camicia rossa"; Pantaloni + nero → "Pantaloni neri"; Sneakers + bianco → "Sneakers bianche"; Maglione + bianco → "Maglione bianco".
- **AC-03.4** Se ho scritto io il nome, cambiare tipo o colore non lo sovrascrive. Il nome è lungo al massimo 40 caratteri.
- **AC-03.5** Scegliendo la categoria, le occasioni si preselezionano (es. Top → lavoro, tempo libero) se non ne avevo scelte; lo stile parte da "casual".
- **AC-03.6** Toccando "Salva" senza categoria, senza colore o senza occasioni, il capo non si salva e un messaggio dice cosa manca.
- **AC-03.7** Con i campi completi, "Salva nel mio armadio" salva il capo sul telefono, apre Armadio e mostra "Aggiunto al tuo armadio ✓". Il capo resta dopo aver ricaricato la pagina.
- **AC-03.8** La spunta "Capo pesante, da inverno" viene salvata e il dettaglio mostra "da inverno".

## BR-04 Categoria "Casa e notte"
- **AC-04.1** La categoria "Casa e notte" contiene i tipi Pigiama e Vestaglia, ed è filtrabile in Armadio.
- **AC-04.2** Un capo di "Casa e notte" non compare mai in outfit del giorno, proposte per occasione o valigia.
- **AC-04.3** Il nome si accorda: Vestaglia + rosso → "Vestaglia rossa"; Pigiama + bianco → "Pigiama bianco".

## BR-05 Armadio: filtri, dettaglio, eliminazione
- **AC-05.1** Il titolo mostra il numero di capi ("1 capo" / "N capi").
- **AC-05.2** I filtri Tutto, Top, Pantaloni, Gonne, Abiti, Capispalla, Scarpe, Accessori, Casa e notte mostrano solo i capi della categoria; se vuota: "Nessun capo in questa categoria."
- **AC-05.3** Con i miei capi, se mancano top (o abito), sotto (pantaloni/gonna/abito) o scarpe, compare l'avviso "Per outfit completi aggiungi …".
- **AC-05.4** Toccando un capo vedo il dettaglio: foto o disegno, colore, tipo, occasioni, stile.
- **AC-05.5** Per un capo mio, "Togli dall'armadio" chiede conferma; confermando il capo (con la sua foto) sparisce dal telefono e compare "Tolto dall'armadio"; annullando non cambia nulla.

## BR-06 Video dell'armadio
- **AC-06.1** Scegliendo il video, vedo i consigli (un capo alla volta, fermo 2-3 secondi, fino a 1 minuto, il video non si salva) e posso registrare o scegliere un video dalla galleria.
- **AC-06.2** Durante l'analisi vedo una barra di avanzamento con "Guardo il video…" e poi "Riconosco i capi…".
- **AC-06.3** Dato un video in cui ogni capo resta fermo almeno ~1 secondo, l'app propone un capo per ogni inquadratura ferma, senza contare due volte un capo ripreso di nuovo.
- **AC-06.4** Video più corto di 1,5 s → "Il video è troppo corto"; nessuna inquadratura ferma → "Non ho trovato capi"; video illeggibile → messaggio di errore.
- **AC-06.5** Nella revisione ogni capo ha spunta, foto scontornata, tipo (menu "Che capo è?") e colore; posso togliere la spunta e cambiare il tipo.
- **AC-06.6** Il pulsante dice "Aggiungi N capi" secondo le spunte; con 0 spunte è disattivato ("Nessun capo scelto").
- **AC-06.7** Se un capo spuntato non ha tipo, il salvataggio si blocca con "Scegli il tipo per N capi, o togli la spunta."
- **AC-06.8** Salvando, tutti i capi spuntati entrano nell'armadio con nome accordato (es. "Camicia azzurra"), occasioni di base della categoria e stile casual; si apre Armadio con "N capi aggiunti ✓". Il video non viene salvato.

## BR-07 Il look di oggi (foto intera vestita)
- **AC-07.1** "Fotografa il look" (da Oggi) mostra i consigli (foto intera, anche allo specchio; la foto non si salva) e permette scatto o galleria.
- **AC-07.2** Data una foto intera di fronte, l'app separa i vestiti in sopra (Top), sotto (Pantaloni, o Gonne se tra le ginocchia c'è stoffa) e scarpe (solo se caviglie e piedi sono visibili).
- **AC-07.3** Foto senza persona → "Non trovo una persona"; foto non intera (senza spalle, fianchi o almeno un ginocchio) → "Serve una foto intera…"; vestiti non separabili → "Non riesco a separare i vestiti…".
- **AC-07.4** Per ogni pezzo trovato, se nel mio armadio c'è un capo della stessa categoria con colore molto simile, vedo "✓ Già nel tuo armadio: <nome>"; altrimenti "✨ Nuovo: lo aggiungo all'armadio".
- **AC-07.5** Toccando "No, è un capo nuovo", il pezzo diventa "Nuovo" e il conteggio del pulsante si aggiorna.
- **AC-07.6** Il pulsante dice "Salva il look (N capi nuovi)" o "Salva il look" se sono tutti già presenti.
- **AC-07.7** Salvando, solo i capi nuovi vengono aggiunti all'armadio (niente doppioni), il look (capi nuovi + già presenti) viene segnato per oggi nel diario, si torna a Oggi con un messaggio di conferma.
- **AC-07.8** La foto della persona non viene salvata: nell'armadio restano solo i ritagli dei vestiti.
- **AC-07.9** Dopo il salvataggio, Oggi mostra "Il tuo look di oggi – Come ti sei vestita" e il pulsante "Rifai la foto del look".

## BR-08 Diario dei look e "Lo indosso"
- **AC-08.1** Su Oggi, "Lo indosso" segna l'outfit del giorno nel diario con la data di oggi e mostra "Segnato nel diario dei look ✓".
- **AC-08.2** Dopo "Lo indosso", Oggi mostra "Il tuo look di oggi – L'outfit che hai scelto" al posto dell'outfit del giorno.
- **AC-08.3** C'è un solo look per giorno: un nuovo look nello stesso giorno sostituisce il precedente.
- **AC-08.4** Outfit → Diario mostra i look dal più recente, con la data in italiano (es. "Sabato 19 dicembre") e le miniature dei capi (max 14 giorni mostrati, 60 conservati).
- **AC-08.5** Senza look, il Diario spiega che si riempie con "Lo indosso" o con la foto del look.
- **AC-08.6** Il diario resta dopo aver ricaricato la pagina (salvato solo sul telefono).

## BR-09 Outfit del giorno
- **AC-09.1** Oggi mostra un outfit "Lavoro, classico" fatto con i capi dell'armadio (miei, o d'esempio se non ne ho) e adatto alla temperatura attuale.
- **AC-09.2** Ogni outfit ha un elenco "perché": colori nella mia palette (o "palette d'esempio" se non l'ho scelta), base neutra con un punto di colore, capospalla se fa freddo, occasione.
- **AC-09.3** "↻ Un altro" mostra la proposta successiva.
- **AC-09.4** Sotto i 18° l'outfit include un capospalla, se ne ho.
- **AC-09.5** Se non ho abbastanza capi per l'occasione, l'app usa comunque tutti i capi e titola "Con quello che hai"; se non si può fare nessun outfit (meno di 2 capi), vedo "Ancora pochi capi" con "Aggiungi un capo".

## BR-10 Proposte per occasione e stile (Outfit → Crea)
- **AC-10.1** Posso scegliere un'occasione (lavoro, tempo libero, serata, cerimonia, sport) e uno stile (classico, casual, minimal, romantico, sportivo); le proposte si aggiornano.
- **AC-10.2** Vedo fino a 3 proposte con collage dei capi e spiegazioni, e una riga con città, gradi e numero di proposte.
- **AC-10.3** Le proposte preferiscono capi dello stile scelto, colori della mia palette e al massimo un capo colorato su base neutra.
- **AC-10.4** Se per l'occasione ho pochi capi compare l'avviso "ti propongo comunque qualcosa con quello che hai".
- **AC-10.5** "♡ Salva" cambia in "♥ Salvato" (oggi non viene conservato: vedi domande aperte).

## BR-11 Meteo vero
- **AC-11.1** Alla prima apertura il meteo è di Salerno, con icona, gradi, minima/massima e consiglio (es. "prendi l'ombrello", "copriti bene").
- **AC-11.2** Toccando la scheda meteo posso cercare una città (fino a 5 risultati con regione e nazione) e sceglierla; il meteo si aggiorna e compare "Meteo di <città> ✓".
- **AC-11.3** Con "Usa la mia posizione", dopo il permesso il meteo è "La tua posizione"; se negato: "Posizione non disponibile: cerca la città."
- **AC-11.4** La città scelta resta dopo aver ricaricato la pagina.
- **AC-11.5** Senza rete e senza meteo salvato, l'app usa 15° e scrive "meteo non disponibile: uso 15°"; gli outfit funzionano lo stesso.
- **AC-11.6** Al servizio meteo si inviano solo nome della città o coordinate (arrotondate a 2 decimali per la posizione); la fonte "Open-Meteo.com" è citata.
- **AC-11.7** Il meteo si riscarica al massimo ogni 30 minuti per la stessa città.

## BR-12 Valigia
- **AC-12.1** In Outfit → Valigia scrivo la destinazione e scelgo 2, 3, 4, 5 o 7 giorni.
- **AC-12.2** "Prepara la valigia" mostra un outfit per giorno con icona del meteo e temperatura massima prevista per quel giorno, e l'occasione del giorno.
- **AC-12.3** Viene indicato il totale: "Per N giorni a <città> ti bastano X capi".
- **AC-12.4** Città non trovata o previsioni non disponibili → avviso e 15° per tutti i giorni.
- **AC-12.5** Senza destinazione → "Scrivi dove vai."; senza capi sufficienti → "Servono più capi nel tuo armadio…".

## BR-13 Schede di Outfit
- **AC-13.1** La pagina Outfit ha tre schede: ✨ Crea, 🧳 Valigia, 📔 Diario; quella attiva è evidenziata e il titolo cambia.
- **AC-13.2** Su Oggi, "Parti? Prepara la valigia" apre Outfit → Valigia.

## BR-14 Armocromia
- **AC-14.1** Senza stagione, Profilo mostra "Scopri la tua palette" con consigli per il selfie, "Fai un selfie", "Dalla galleria" e "La conosci già? Sceglila tu" con le 4 stagioni (Primavera, Estate, Autunno, Inverno).
- **AC-14.2** Toccando una stagione, viene salvata subito come "scelta da te" e compare "La tua stagione: <nome>".
- **AC-14.3** Con un selfie ben illuminato, l'app calcola sottotono, contrasto e stagione, mostra i colori di pelle, capelli, occhi e "Risultato indicativo".
- **AC-14.4** Se il risultato è incerto compare l'avviso di riprovare con luce naturale; se non c'è un viso o la pelle non si legge, un messaggio lo spiega e nulla viene salvato.
- **AC-14.5** Con una stagione, Profilo mostra 8 "I tuoi colori" e 3 "Da evitare vicino al viso", e posso cambiare stagione o rifare il selfie.
- **AC-14.6** Gli outfit danno punti ai capi nei colori della mia palette e lo scrivono nel "perché" ("… nella tua palette <stagione>"). Senza stagione si usa Autunno come palette d'esempio.
- **AC-14.7** Su Oggi la scheda profilo mostra "La tua palette: <stagione>" (o "Scopri la tua palette" se non scelta).

## BR-15 Silhouette
- **AC-15.1** Senza silhouette, Profilo mostra "Scopri la tua silhouette" con consigli per la foto, "Scatta", "Dalla galleria" e la scelta a mano tra Clessidra, Pera, Triangolo invertito, Rettangolo, Mela.
- **AC-15.2** Scegliendola a mano viene salvata subito come "Scelta da te", con descrizione e 3 consigli di stile.
- **AC-15.3** Con una foto intera valida, l'app mostra le barre di spalle, vita e fianchi, la forma, i consigli e "Risultato indicativo".
- **AC-15.4** Foto non valide danno un messaggio chiaro (nessuna persona, non intera, troppo lontana, sfondo, braccia attaccate) e nulla viene salvato.
- **AC-15.5** Posso cambiare silhouette o rifare la foto in ogni momento.

## BR-16 Privacy e dati solo sul telefono
- **AC-16.1** Selfie, foto intere per la silhouette e foto del look non vengono mai salvate né inviate: si salvano solo i risultati (stagione, colori, misure relative, ritagli dei vestiti).
- **AC-16.2** Capi, foto dei capi, profilo, diario e città restano solo sul telefono; nessuna foto lascia il dispositivo (le sole richieste esterne sono meteo/ricerca città e i file del sito/modelli).
- **AC-16.3** Profilo mostra la nota privacy "I tuoi dati sono tuoi".
- **AC-16.4** "Cancella tutti i miei dati" chiede conferma; confermando, cancella dal telefono tutti i miei capi con le foto, il profilo (armocromia, silhouette e misure), il diario dei look, i preferiti, la città e il meteo salvati, e mostra "Fatto: tutti i tuoi dati sono stati cancellati da questo telefono." Annullando non cambia nulla.
- **AC-16.5** Dopo la cancellazione l'armadio torna ai capi d'esempio e la palette torna quella d'esempio.

## BR-17 [FUTURO – fase 4] Prova virtuale (collage)
- **AC-17.1** Outfit → Crea: il pulsante "Prova virtuale · Fase 4" mostra solo l'avviso "La prova virtuale arriva nella Fase 4: per ora è un collage."
- **AC-17.2** [FUTURO] L'outfit viene mostrato come collage dei capi accostati (sopra, sotto, scarpe), salvabile come immagine sul telefono.

## BR-18 [FUTURO – fase 4] Shopping intelligente
- **AC-18.1** [FUTURO] L'app suggerisce i capi mancanti che creano più nuovi abbinamenti, nei colori della mia palette.

## BR-19 [FUTURO – fase 4] Tendenze
- **AC-19.1** [FUTURO] Le proposte tengono conto delle tendenze della stagione, senza servizi a pagamento.

## BR-20 [FUTURO – fase 5] Abbonamenti e account
- **AC-20.1** [FUTURO] Account facoltativo con backup online (Supabase gratuito) e cancellazione anche online.
- **AC-20.2** [FUTURO] Funzioni Premium separate da quelle gratuite; prima di guadagnare il meteo passa a un piano commerciale.

## BR-21 [FUTURO – fase 5] Social e partner
- **AC-21.1** [FUTURO] Condividere un look e farlo votare agli amici, solo per scelta esplicita dell'utente.
- **AC-21.2** [FUTURO] Collaborazioni con negozi e brand (affiliazioni), dichiarate in modo trasparente.

---

## Domande e decisioni aperte per l'utente
1. **Misure**: in Profilo altezza e taglia si possono scrivere ma **non vengono salvate né usate**. Le salviamo (e le cancelliamo con "Cancella tutto") o togliamo il riquadro?
2. **"♡ Salva" outfit**: oggi cambia solo la scritta e si perde. Vuoi una sezione "Outfit preferiti"?
3. **Cancella tutto**: non cancella la città del meteo (può essere "La tua posizione" con coordinate). La cancelliamo anche quella e torniamo a Salerno?
4. **Modifica capo**: un capo salvato (es. dal video, con stile sempre "casual") non si può modificare, solo eliminare. Aggiungiamo "Modifica"?
5. **Outfit del giorno** è sempre "Lavoro, classico": lo lasciamo o usiamo occasione/stile preferiti dell'utente (o il giorno della settimana)?
6. **Beige e sabbia** contano sempre "nella palette", anche per l'Inverno che li ha tra i colori da evitare: va corretto?
7. **Look di oggi**: riconosce un capo già presente per categoria + colore (non per tipo, come scritto in CLAUDE.md) e tiene un solo look al giorno. Va bene così?
8. **Valigia**: massimo 7 giorni, stile sempre casual, città predefinita "Parigi". Vuoi più giorni, scegliere lo stile o avere un campo vuoto?
