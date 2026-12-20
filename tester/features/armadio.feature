# Batteria 👗 Armadio: aggiungere un capo a mano, tipi e nomi accordati, filtri, dettaglio, eliminazione,
# e la categoria "Casa e notte" (pigiama e vestaglia) che non deve mai finire negli outfit.

@armadio
Feature: Il mio armadio
  Come persona che vuole outfit con i propri vestiti
  voglio aggiungere, vedere e togliere i miei capi
  così l'app mi propone abbinamenti con quello che ho davvero

  # --- capi d'esempio ---

  @B07 @AC-01.4
  Scenario: Senza capi miei l'armadio mostra i 19 capi d'esempio con l'avviso
    Given un telefono senza capi miei
    And l'app è aperta sulla pagina "Oggi"
    When apre la pagina "Armadio"
    Then il titolo della pagina è "19 capi"
    And vede l'etichetta "Esempio"
    And vede "Questi sono capi di esempio"
    And vede "da quel momento vedrai solo i tuoi"

  @B08 @AC-01.6
  Scenario: Un capo d'esempio si può guardare ma non eliminare
    Given l'app è aperta sulla pagina "Armadio"
    When tocca il capo "Trench beige"
    Then vede "Questo è un capo di esempio."
    And non vede il pulsante "Togli dall'armadio"

  # --- aggiungere un capo a mano ---

  @B09 @AC-02.1
  Scenario: Il pulsante + offre quattro modi per aggiungere un capo
    Given l'app è aperta sulla pagina "Oggi"
    When tocca il pulsante "Aggiungi al tuo armadio"
    Then vede le scelte:
      | Scatta una foto                      |
      | Scegli dalla galleria                |
      | Aggiungi a mano                      |
      | Scansiona l'armadio con un video     |

  @B10 @AC-03.1
  Scenario: "Aggiungi a mano" apre la scheda del nuovo capo senza foto
    Given l'app è aperta sulla pagina "Oggi"
    And ha aperto il foglio "Aggiungi al tuo armadio"
    When sceglie "Aggiungi a mano"
    Then vede "Nuovo capo"
    And vede "Nessuna foto"
    And nessuna categoria è scelta

  @B11 @AC-03.2 @AC-04.1
  Scenario Outline: Scelta la categoria "<categoria>" compaiono i suoi tipi, con "<base>" già scelto
    Given ha aperto la scheda "Aggiungi a mano"
    When sceglie la categoria "<categoria>"
    Then i tipi proposti sono "<tipi>"
    And il tipo scelto è "<base>"

    Examples:
      | categoria    | tipi                                                       | base     |
      | Top          | T-shirt, Camicia, Camicetta, Maglione, Felpa, Canotta, Top | Top      |
      | Pantaloni    | Jeans, Pantaloni, Shorts, Leggings                         | Pantaloni |
      | Scarpe       | Scarpe, Sneakers, Décolleté, Stivali, Sandali, Mocassini   | Scarpe   |
      | Casa e notte | Pigiama, Vestaglia                                         | Pigiama  |

  @B12 @AC-03.2
  Scenario: Le categorie del nuovo capo sono otto, compresa "Casa e notte"
    Given l'app è aperta sulla pagina "Oggi"
    And ha aperto il foglio "Aggiungi al tuo armadio"
    When sceglie "Aggiungi a mano"
    Then le categorie proposte sono "Top, Pantaloni, Gonne, Abiti, Capispalla, Scarpe, Accessori, Casa e notte"

  @B13 @AC-03.3 @AC-04.3
  Scenario Outline: Il nome si scrive da solo e si accorda: <tipo> + <colore> = "<nome>"
    Given ha aperto la scheda "Aggiungi a mano"
    And ha scelto la categoria "<categoria>" e il tipo "<tipo>"
    When sceglie il colore "<colore>"
    Then il nome del capo è "<nome>"

    Examples:
      | categoria    | tipo      | colore | nome             |
      | Top          | Camicia   | rosso  | Camicia rossa    |
      | Pantaloni    | Pantaloni | nero   | Pantaloni neri   |
      | Scarpe       | Sneakers  | bianco | Sneakers bianche |
      | Top          | Maglione  | bianco | Maglione bianco  |
      | Casa e notte | Vestaglia | rosso  | Vestaglia rossa  |
      | Casa e notte | Pigiama   | bianco | Pigiama bianco   |

  @B14 @AC-03.4
  Scenario: Il nome scritto a mano non viene sovrascritto cambiando il colore
    Given ha aperto la scheda "Aggiungi a mano"
    And ha scelto la categoria "Top" e il tipo "Camicia"
    And ha scritto il nome "La mia camicia del cuore"
    When sceglie il colore "verde"
    Then il nome del capo è "La mia camicia del cuore"

  @B15 @AC-03.4
  Scenario: Il nome è lungo al massimo 40 caratteri
    Given ha aperto la scheda "Aggiungi a mano"
    When scrive il nome "Maglioncino a collo alto di lana merino grigio perla con bottoni"
    Then il nome del capo ha 40 caratteri

  @B16 @AC-03.5
  Scenario: Scelta la categoria, occasioni e stile si preselezionano
    Given ha aperto la scheda "Aggiungi a mano"
    When sceglie la categoria "Gonne"
    Then le occasioni scelte sono "Tempo libero, Lavoro, Serata"
    And lo stile scelto è "Casual"

  @B17 @AC-03.6
  Scenario Outline: Senza <manca> il capo non si salva e l'app dice cosa manca
    Given ha aperto la scheda "Aggiungi a mano"
    And ha compilato la scheda così:
      | categoria | <categoria> |
      | colore    | <colore>    |
      | occasioni | <occasioni> |
    When tocca il pulsante "Salva nel mio armadio"
    Then compare l'avviso "<messaggio>"
    And nel telefono non c'è nessun capo mio

    Examples:
      | manca        | categoria | colore | occasioni | messaggio                       |
      | categoria    |           | rosso  |           | Scegli la categoria del capo.   |
      | colore       | Top       |        |           | Scegli il colore principale.    |
      | occasioni    | Top       | rosso  | nessuna   | Scegli almeno un'occasione.     |

  @B18 @fumo @AC-03.7 @AC-01.5 @AC-05.1
  Scenario: Un capo completo si salva sul telefono e resta dopo aver ricaricato la pagina
    Given ha aperto la scheda "Aggiungi a mano"
    And ha compilato la scheda così:
      | categoria | Top     |
      | tipo      | Camicia |
      | colore    | rosso   |
    When tocca il pulsante "Salva nel mio armadio"
    Then compare l'avviso "Aggiunto al tuo armadio ✓"
    And il titolo della pagina è "1 capo"
    And vede il capo "Camicia rossa"
    And non vede l'etichetta "Esempio"
    And dopo aver ricaricato la pagina, nell'armadio c'è ancora "Camicia rossa"

  @B19 @AC-03.8
  Scenario: La spunta "Capo pesante, da inverno" si salva e compare nel dettaglio
    Given ha aperto la scheda "Aggiungi a mano"
    And ha compilato la scheda così:
      | categoria | Top      |
      | tipo      | Maglione |
      | colore    | cammello |
      | pesante   | sì       |
    When tocca il pulsante "Salva nel mio armadio"
    Then il capo "Maglione cammello" nel telefono è segnato "da inverno"
    And nel dettaglio di "Maglione cammello" si legge "da inverno"

  # --- filtri, dettaglio, eliminazione ---

  @B20 @AC-05.2 @AC-05.1 @AC-04.1
  Scenario Outline: Il filtro "<filtro>" mostra solo i capi della categoria
    Given nell'armadio ci sono i miei capi:
      | nome             | tipo      | colore |
      | Camicia rossa    | Camicia   | rosso  |
      | Pantaloni neri   | Pantaloni | nero   |
      | Sneakers bianche | Sneakers  | bianco |
      | Vestaglia rossa  | Vestaglia | rosso  |
    And l'app è aperta sulla pagina "Armadio"
    When tocca il filtro "<filtro>"
    Then vede solo i capi "<capi>"
    And il titolo della pagina è "4 capi"

    Examples:
      | filtro       | capi                                                            |
      | Top          | Camicia rossa                                                   |
      | Casa e notte | Vestaglia rossa                                                 |
      | Tutto        | Camicia rossa, Pantaloni neri, Sneakers bianche, Vestaglia rossa |

  @B21 @AC-05.2
  Scenario: Un filtro senza capi lo dice chiaramente
    Given nell'armadio ci sono i miei capi:
      | nome          | tipo    | colore |
      | Camicia rossa | Camicia | rosso  |
    And l'app è aperta sulla pagina "Armadio"
    When tocca il filtro "Gonne"
    Then vede "Nessun capo in questa categoria."

  @B22 @AC-05.3
  Scenario: Se mancano sotto e scarpe l'armadio lo suggerisce
    Given nell'armadio ci sono i miei capi:
      | nome          | tipo    | colore |
      | Camicia rossa | Camicia | rosso  |
    And l'app è aperta sulla pagina "Oggi"
    When apre la pagina "Armadio"
    Then vede "Per outfit completi aggiungi pantaloni o una gonna, delle scarpe."

  @B23 @AC-05.4
  Scenario: Il dettaglio di un capo mostra colore, tipo, occasioni e stile
    Given nell'armadio ci sono i miei capi:
      | nome          | tipo    | colore | occasioni         | stili             |
      | Camicia rossa | Camicia | rosso  | lavoro, serata    | classico, minimal |
    And l'app è aperta sulla pagina "Armadio"
    When tocca il capo "Camicia rossa"
    Then il dettaglio mostra:
      | Rosso                              |
      | Camicia                            |
      | Occasioni: lavoro, serata          |
      | Stile: classico, minimal           |
    And vede il pulsante "Togli dall'armadio"

  @B24 @fumo @AC-05.5
  Scenario: Confermando, il capo viene tolto dall'armadio e dal telefono
    Given nell'armadio ci sono i miei capi:
      | nome           | tipo      | colore |
      | Camicia rossa  | Camicia   | rosso  |
      | Pantaloni neri | Pantaloni | nero   |
    And l'app è aperta sulla pagina "Armadio"
    And ha aperto il dettaglio di "Camicia rossa"
    And alla domanda di conferma risponderà "OK"
    When tocca il pulsante "Togli dall'armadio"
    Then l'app ha chiesto "Togliere \"Camicia rossa\" dal tuo armadio?"
    And compare l'avviso "Tolto dall'armadio"
    And non vede il capo "Camicia rossa"
    And nel telefono restano solo i capi "Pantaloni neri"

  @B25 @AC-05.5
  Scenario: Annullando la conferma il capo resta
    Given nell'armadio ci sono i miei capi:
      | nome          | tipo    | colore |
      | Camicia rossa | Camicia | rosso  |
    And l'app è aperta sulla pagina "Armadio"
    And ha aperto il dettaglio di "Camicia rossa"
    And alla domanda di conferma risponderà "Annulla"
    When tocca il pulsante "Togli dall'armadio"
    Then nel telefono restano solo i capi "Camicia rossa"

  # --- Casa e notte: mai negli outfit ---

  @B26 @AC-04.2
  Scenario: Pigiama e vestaglia non compaiono nell'outfit del giorno
    Given nell'armadio ci sono i miei capi:
      | nome             | tipo      | colore | occasioni                       |
      | Camicia bianca   | Camicia   | bianco |                                 |
      | Pantaloni neri   | Pantaloni | nero   |                                 |
      | Sneakers bianche | Sneakers  | bianco |                                 |
      | Vestaglia rossa  | Vestaglia | rosso  | lavoro, tempo libero, serata    |
      | Pigiama azzurro  | Pigiama   | azzurro | lavoro, tempo libero, serata   |
    When apre l'app
    Then l'outfit del giorno non contiene "Vestaglia rossa, Pigiama azzurro"
    And l'outfit del giorno contiene "Camicia bianca"

  @B27 @AC-04.2
  Scenario Outline: Pigiama e vestaglia non compaiono nelle proposte per "<occasione>"
    Given nell'armadio ci sono i miei capi:
      | nome             | tipo      | colore  | occasioni                                     |
      | Camicia bianca   | Camicia   | bianco  |                                               |
      | Pantaloni neri   | Pantaloni | nero    |                                               |
      | Vestaglia rossa  | Vestaglia | rosso   | lavoro, tempo libero, serata, cerimonia, sport |
      | Pigiama azzurro  | Pigiama   | azzurro | lavoro, tempo libero, serata, cerimonia, sport |
    And l'app è aperta sulla pagina "Outfit"
    When sceglie l'occasione "<occasione>"
    Then c'è almeno una proposta
    And nessuna proposta contiene "Vestaglia rossa, Pigiama azzurro"

    Examples:
      | occasione    |
      | Lavoro       |
      | Serata       |
      | Sport        |

  @B28 @AC-04.2
  Scenario: Pigiama e vestaglia non finiscono in valigia
    Given nell'armadio ci sono i miei capi:
      | nome             | tipo      | colore  | occasioni                     |
      | Camicia bianca   | Camicia   | bianco  |                               |
      | Pantaloni neri   | Pantaloni | nero    |                               |
      | Vestaglia rossa  | Vestaglia | rosso   | lavoro, tempo libero, serata  |
      | Pigiama azzurro  | Pigiama   | azzurro | lavoro, tempo libero, serata  |
    And l'app è aperta sulla scheda "🧳 Valigia" di Outfit
    And ha scelto 7 giorni
    When tocca il pulsante "Prepara la valigia"
    Then la valigia ha 7 giorni
    And nessun giorno della valigia contiene "Vestaglia rossa, Pigiama azzurro"
