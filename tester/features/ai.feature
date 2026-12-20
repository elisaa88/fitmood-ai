# Batteria 🤖 AI nel telefono: foto di un capo, video dell'armadio, look di oggi, selfie e foto intera.
# Le foto dei capi e i video sono SINTETICI: le prove li disegnano nel browser (sagoma di una maglietta colorata
# su fondo chiaro; il video si registra dal disegno). Selfie e foto intera sono le foto di prova di MediaPipe
# (tester/dati/README.md). L'AI vera dell'app (MediaPipe, cartella sito/ai/) gira nel browser della prova.
# Gli scenari @manuale non girano in automatico: servono foto o video veri (vedi il commento di ognuno).

@ai
Feature: L'AI del telefono riconosce capi, look, palette e silhouette
  Come persona con un armadio pieno
  voglio fotografare o riprendere i miei vestiti e me stessa
  così l'app compila le schede e trova palette e silhouette, senza che le mie foto escano dal telefono

  # --- foto di un capo ---

  @B80 @AC-02.2
  Scenario Outline: "<scelta>" apre la scelta di un'immagine <come>
    Given l'app è aperta sulla pagina "Oggi"
    And ha aperto il foglio "Aggiungi al tuo armadio"
    When sceglie "<scelta>"
    Then si apre la scelta di un file di tipo "image/*" <come>

    Examples:
      | scelta                | come                             |
      | Scatta una foto       | con la fotocamera posteriore     |
      | Scegli dalla galleria | senza fotocamera                 |

  @B81 @fumo @AC-02.3 @AC-02.4 @AC-02.5 @AC-02.6
  Scenario: La foto di una maglietta rossa viene scontornata, colorata e riconosciuta
    Given l'app è aperta sulla pagina "Oggi"
    And ha aperto il foglio "Aggiungi al tuo armadio"
    When sceglie dalla galleria la foto di una maglietta "rosso"
    Then durante l'analisi ha visto "Analizzo la foto… La prima volta preparo l'AI (circa 25 MB)"
    And alla fine dell'analisi vede "Sfondo tolto. Colore: rosso. Sembra: Top."
    And l'anteprima mostra "Il capo ritagliato"
    And il colore scelto è "rosso"
    And la categoria scelta è "Top"
    And il nome del capo è "Top rosso"

  @B82 @AC-02.6
  Scenario: Se l'AI non è sicura della categoria la lascia scegliere a me
    # un quadrato verde non somiglia a nessun vestito: l'AI non deve indovinare la categoria
    Given l'app è aperta sulla pagina "Oggi"
    And ha aperto il foglio "Aggiungi al tuo armadio"
    When sceglie dalla galleria la foto di un quadrato "verde"
    Then alla fine dell'analisi vede "Scegli tu la categoria: dalla foto non ne sono sicura."
    And il colore scelto è "verde"
    And nessuna categoria è scelta

  @B83 @AC-02.7
  Scenario: Se l'AI non si scarica, l'app chiede di compilare a mano
    Given i file dell'AI non si possono scaricare
    And l'app è aperta sulla pagina "Oggi"
    And ha aperto il foglio "Aggiungi al tuo armadio"
    When sceglie dalla galleria la foto di una maglietta "rosso"
    Then alla fine dell'analisi vede "Intanto compila tu i campi: la foto si salva lo stesso."

  @B84 @AC-02.7
  Scenario: Senza AI la foto del capo si salva lo stesso
    Given i file dell'AI non si possono scaricare
    And l'app è aperta sulla pagina "Oggi"
    And ha scelto dalla galleria la foto di una maglietta "rosso"
    And ha compilato la scheda così:
      | categoria | Top   |
      | colore    | rosso |
    When tocca il pulsante "Salva nel mio armadio"
    Then compare l'avviso "Aggiunto al tuo armadio ✓"
    And il capo "Top rosso" nel telefono ha una foto

  @B85 @AC-02.8
  Scenario: La foto salvata è rimpicciolita (lato lungo al massimo 640 px)
    Given l'app è aperta sulla pagina "Oggi"
    And ha scelto dalla galleria la foto di una maglietta "rosso" grande 2000 × 1500 pixel
    And l'analisi della foto è finita
    When tocca il pulsante "Salva nel mio armadio"
    Then il capo "Top rosso" nel telefono ha una foto con il lato lungo di al massimo 640 pixel

  @B86 @AC-02.8 @AC-02.7
  Scenario: Anche senza AI la foto salvata è rimpicciolita a 640 px
    Given i file dell'AI non si possono scaricare
    And l'app è aperta sulla pagina "Oggi"
    And ha scelto dalla galleria la foto di una maglietta "rosso" grande 2000 × 1500 pixel
    And l'analisi della foto è finita
    And ha compilato la scheda così:
      | categoria | Top   |
      | colore    | rosso |
    When tocca il pulsante "Salva nel mio armadio"
    Then il capo "Top rosso" nel telefono ha una foto con il lato lungo di al massimo 640 pixel

  # --- video dell'armadio ---

  @B87 @AC-06.1
  Scenario: Il video dell'armadio parte con i consigli
    Given l'app è aperta sulla pagina "Oggi"
    And ha aperto il foglio "Aggiungi al tuo armadio"
    When sceglie "Scansiona l'armadio con un video"
    Then vede "un capo alla volta"
    And vede "2-3 secondi"
    And vede "Fino a 1 minuto di video"
    And vede "non si salva"
    And vede i pulsanti "🎥 Registra il video, Scegli un video dalla galleria"

  @B88 @AC-06.2 @AC-06.3 @AC-06.5
  Scenario: Da un video con tre inquadrature ferme l'app trova 2 capi (il rosso ripreso due volte conta una volta)
    Given l'app è aperta sulla pagina "Oggi"
    And ha aperto i consigli del video dell'armadio
    When sceglie dalla galleria il video "tre inquadrature"
    Then durante l'analisi ha visto in ordine "Guardo il video…, Riconosco i capi…"
    And vede "Ho trovato 2 capi"
    And i capi trovati sono:
      | tipo | colore  | spunta |
      | Top  | Rosso   | sì     |
      | Top  | Azzurro | sì     |
    And il pulsante per salvare dice "Aggiungi 2 capi"

  @B89 @AC-06.4
  Scenario Outline: Un video <video> dà un messaggio chiaro
    Given l'app è aperta sulla pagina "Oggi"
    And ha aperto i consigli del video dell'armadio
    When sceglie dalla galleria il video "<video>"
    Then alla fine dell'analisi del video vede "<messaggio>"

    Examples:
      | video                    | messaggio                                   |
      | corto                    | Il video è troppo corto                     |
      | senza inquadrature ferme | Non ho trovato capi                         |
      | illeggibile              | Non riesco a leggere questo video           |

  @B90 @AC-06.6
  Scenario Outline: Il pulsante conta i capi spuntati (<tolte> spunte tolte)
    Given l'app è aperta sulla pagina "Oggi"
    And ha scansionato il video "tre inquadrature"
    When toglie la spunta a <tolte> capi
    Then il pulsante per salvare dice "<pulsante>"
    And il pulsante per salvare è <stato>

    Examples:
      | tolte | pulsante          | stato       |
      | 1     | Aggiungi 1 capo   | attivo      |
      | 2     | Nessun capo scelto | disattivato |

  @B91 @AC-06.7
  Scenario: Un capo spuntato senza tipo blocca il salvataggio
    Given l'app è aperta sulla pagina "Oggi"
    And ha scansionato il video "tre inquadrature"
    And per il capo 2 ha scelto il tipo "Che capo è?"
    When tocca il pulsante "Aggiungi 2 capi"
    Then compare l'avviso "Scegli il tipo per 1 capo, o togli la spunta."
    And nel telefono non c'è nessun capo mio

  @B92 @AC-06.5 @AC-06.8
  Scenario: Salvando, i capi spuntati entrano nell'armadio con nome, occasioni e stile
    Given l'app è aperta sulla pagina "Oggi"
    And ha scansionato il video "tre inquadrature"
    And per il capo 1 ha scelto il tipo "Camicia"
    When tocca il pulsante "Aggiungi 2 capi"
    Then compare l'avviso "2 capi aggiunti ✓"
    And il titolo della pagina è "2 capi"
    And nel telefono restano solo i capi "Camicia rossa, Top azzurro"
    And ogni capo nel telefono ha le occasioni "tempo libero, lavoro", lo stile "casual" e una foto
    And nel telefono non è stato salvato nessun video

  # --- il look di oggi ---

  @B93 @AC-07.1
  Scenario: "Fotografa il look" spiega come fare la foto
    Given l'app è aperta sulla pagina "Oggi"
    When tocca il pulsante "📸 Ti sei già vestita? Fotografa il look"
    Then vede "Foto intera"
    And vede "va bene anche allo specchio"
    And vede "La tua foto non si salva"
    And vede i pulsanti "📸 Scatta la foto, Scegli dalla galleria"

  @B94 @AC-07.2 @AC-07.4 @AC-07.6 @AC-16.2
  Scenario: Dalla foto intera l'app separa sopra e sotto e li propone come nuovi
    Given nell'armadio ci sono i miei capi:
      | nome             | tipo      | colore |
      | Camicia rossa    | Camicia   | rosso  |
      | Pantaloni bianchi | Pantaloni | bianco |
    And l'app è aperta sulla pagina "Oggi"
    When sceglie dalla galleria la foto del look "pose.jpg"
    Then vede "Ho separato i tuoi vestiti"
    And i pezzi trovati sono:
      | tipo      | stato                             |
      | Top       | ✨ Nuovo: lo aggiungo all'armadio |
      | Pantaloni | ✨ Nuovo: lo aggiungo all'armadio |
    And il pulsante per salvare dice "Salva il look (2 capi nuovi)"
    And nessuna foto è uscita dal telefono: fuori dal sito dell'app è andata solo la richiesta del meteo

  @B95 @AC-07.4 @AC-07.6
  Scenario: Un capo già nell'armadio (stessa categoria, colore simile) viene riconosciuto
    Given nell'armadio c'è già una "Canotta antracite" dello stesso colore del sopra della foto "pose.jpg"
    And l'app è aperta sulla pagina "Oggi"
    When sceglie dalla galleria la foto del look "pose.jpg"
    Then il pezzo "Top" dice "✓ Già nel tuo armadio: Canotta antracite"
    And il pulsante per salvare dice "Salva il look (1 capo nuovo)"

  @B96 @AC-07.5
  Scenario: "No, è un capo nuovo" lo fa diventare nuovo
    Given nell'armadio c'è già una "Canotta antracite" dello stesso colore del sopra della foto "pose.jpg"
    And l'app è aperta sulla pagina "Oggi"
    And ha scelto dalla galleria la foto del look "pose.jpg"
    When tocca "No, è un capo nuovo"
    Then il pezzo "Top" dice "✨ Nuovo: lo aggiungo all'armadio"
    And il pulsante per salvare dice "Salva il look (2 capi nuovi)"

  @B97 @AC-07.7 @AC-07.8 @AC-07.9 @AC-08.3
  Scenario: Salvando il look si aggiungono solo i capi nuovi e il look sostituisce quello di oggi
    Given nell'armadio c'è già una "Canotta antracite" dello stesso colore del sopra della foto "pose.jpg"
    And oggi ha già segnato con "Lo indosso" un altro outfit
    And l'app è aperta sulla pagina "Oggi"
    And ha scelto dalla galleria la foto del look "pose.jpg"
    When tocca il pulsante "Salva il look (1 capo nuovo)"
    Then compare l'avviso "Look salvato ✓ 1 capo nuovo aggiunto all'armadio"
    And vede "Come ti sei vestita"
    And vede il pulsante "📸 Rifai la foto del look"
    And nel telefono restano solo i capi "Canotta antracite, Pantaloni antracite"
    And il diario nel telefono ha 1 look, di oggi, con i capi "Canotta antracite, Pantaloni antracite"
    And nessuna foto salvata è la foto intera della persona

  @B98 @AC-07.3
  Scenario Outline: Una foto non adatta al look dà un messaggio chiaro (<foto>)
    Given l'app è aperta sulla pagina "Oggi"
    When sceglie dalla galleria la foto del look "<foto>"
    Then alla fine dell'analisi del look vede "<messaggio>"

    Examples:
      | foto            | messaggio                           |
      | senza persone   | Non trovo una persona nella foto.   |
      | portrait.jpg    | Serve una foto intera, di fronte    |

  @B99 @manuale @AC-07.3
  Scenario: Vestiti che non si separano dallo sfondo
    # Manuale: serve una foto vera con persona intera e vestiti dello stesso colore dello sfondo;
    # con immagini sintetiche il modello non trova la persona, quindi non si arriva a questo caso.
    Given una foto intera vestita di beige davanti a un muro beige
    When la sceglie come foto del look
    Then vede "Non riesco a separare i vestiti"

  @B100 @manuale @AC-07.2
  Scenario: Gonna riconosciuta come gonna e scarpe ritagliate se i piedi si vedono
    # Manuale: servono foto vere (una con gonna, una con scarpe ben visibili): le foto di prova di MediaPipe
    # hanno pantaloncini e piedi nudi.
    Given una foto intera con gonna al ginocchio e scarpe visibili
    When la sceglie come foto del look
    Then i pezzi trovati sono sopra, gonna e scarpe

  # --- selfie (armocromia) e foto intera (silhouette) ---

  @B101 @AC-14.3 @AC-16.1
  Scenario: Dal selfie l'app calcola la stagione e salva solo i risultati
    Given l'app è aperta sulla pagina "Profilo"
    When sceglie dalla galleria il selfie "portrait.jpg"
    Then compare l'avviso "La tua stagione:"
    And vede i colori misurati "pelle, capelli, occhi"
    And vede "Sottotono"
    And vede "Risultato indicativo"
    And nel telefono è salvata una stagione calcolata dal selfie
    And nel telefono non è salvata nessuna foto della persona

  @B102 @AC-14.4
  Scenario: Un selfie senza viso non salva niente
    Given l'app è aperta sulla pagina "Profilo"
    When sceglie dalla galleria il selfie "senza persone"
    Then alla fine dell'analisi del profilo vede "Non vedo un viso"
    And nel telefono non è salvata nessuna stagione

  @B103 @AC-14.4
  Scenario: Se il risultato del selfie è incerto il profilo consiglia di riprovare
    Given nel telefono c'è una stagione "estate" calcolata da un selfie con risultato incerto
    And l'app è aperta sulla pagina "Oggi"
    When apre la pagina "Profilo"
    Then vede "Risultato incerto"
    And vede "luce naturale"

  @B104 @manuale @AC-14.4
  Scenario: Selfie con luce gialla o pelle non leggibile
    # Manuale: servono selfie veri con luce artificiale gialla o in controluce; non si possono disegnare.
    Given un selfie scattato in controluce
    When lo sceglie per l'armocromia
    Then vede "Non riesco a leggere il colore della pelle" oppure l'avviso di risultato incerto

  @B105 @AC-15.3
  Scenario: Dalla foto intera l'app misura spalle, vita e fianchi
    Given l'app è aperta sulla pagina "Profilo"
    When sceglie dalla galleria la foto intera "pose.jpg"
    Then compare l'avviso "La tua silhouette:"
    And vede le barre "Spalle, Vita, Fianchi"
    And vede "Risultato indicativo"
    And la silhouette ha 3 consigli di stile
    And nel telefono non è salvata nessuna foto della persona

  @B106 @AC-15.4
  Scenario Outline: Una foto intera non valida non salva niente (<foto>)
    Given l'app è aperta sulla pagina "Profilo"
    When sceglie dalla galleria la foto intera "<foto>"
    Then alla fine dell'analisi del profilo vede "<messaggio>"
    And nel telefono non è salvata nessuna silhouette

    Examples:
      | foto          | messaggio                               |
      | senza persone | Non trovo una persona nella foto.       |
      | portrait.jpg  | Serve una foto intera, di fronte        |

  @B107 @manuale @AC-15.4
  Scenario: Foto intera troppo lontana, con sfondo confuso o braccia attaccate
    # Manuale: servono foto vere di persone intere in queste tre situazioni.
    Given tre foto intere: persona piccola e lontana, sfondo pieno di oggetti, braccia lungo il corpo
    When le sceglie una alla volta per la silhouette
    Then vede per ognuna il messaggio giusto e nulla viene salvato

  @B108 @manuale @AC-06.3
  Scenario: Video vero dell'armadio con capi appesi
    # Manuale: il video sintetico (B88) prova la logica; con un video vero si controlla che i capi reali,
    # appesi o stesi sul letto, siano trovati uno per inquadratura.
    Given un video vero di 20 secondi con 5 capi ripresi uno alla volta
    When lo sceglie dalla galleria
    Then l'app propone 5 capi, senza doppioni
