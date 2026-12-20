# Batteria ✨ Outfit: outfit del giorno, proposte per occasione e stile, preferiti, "Lo indosso" e diario dei look.
# Senza capi miei l'app usa i 19 capi d'esempio; senza stagione scelta usa la palette d'esempio (Autunno).

@outfit
Feature: Outfit del giorno, proposte e diario
  Come persona che si veste ogni mattina
  voglio proposte adatte al meteo e all'occasione, e ricordarmi cosa ho indossato
  così scelgo in fretta e non ripeto sempre gli stessi abbinamenti

  # --- outfit del giorno ---

  @B29 @fumo @AC-09.1 @AC-09.2
  Scenario: Oggi propone un outfit "Lavoro, classico" con i capi d'esempio e spiega perché
    Given un telefono senza capi miei
    And il meteo di adesso è 20° e sereno
    And ha aperto l'app
    When tocca il pulsante "Inizia"
    Then vede "Lavoro, classico"
    And l'outfit del giorno ha almeno 2 capi
    And il perché dell'outfit del giorno contiene "nella palette d'esempio Autunno"
    And il perché dell'outfit del giorno contiene "Adatto a: lavoro."

  @B30 @AC-09.3
  Scenario: "↻ Un altro" mostra una proposta diversa
    Given l'app è aperta sulla pagina "Oggi"
    And si ricorda l'outfit del giorno
    When tocca il pulsante "↻ Un altro"
    Then l'outfit del giorno è diverso da prima

  @B31 @AC-09.4 @AC-09.2
  Scenario: Sotto i 18° l'outfit del giorno ha un capospalla
    Given il meteo di adesso è 10° e sereno
    And l'app è aperta sulla pagina "Armadio"
    When apre la pagina "Oggi"
    Then l'outfit del giorno contiene uno tra "Trench beige, Blazer nero, Piumino blu notte"
    And il perché dell'outfit del giorno contiene "Ci sono 10°: aggiungiamo un capospalla."

  @B32 @AC-09.5
  Scenario: Con un solo capo l'app chiede di aggiungerne altri
    Given nell'armadio ci sono i miei capi:
      | nome          | tipo    | colore |
      | Camicia rossa | Camicia | rosso  |
    When apre l'app
    Then vede "Ancora pochi capi"
    And vede il pulsante "Aggiungi un capo"

  @B33 @AC-09.5
  Scenario: Se nessun capo va bene per il lavoro, l'outfit è "Con quello che hai"
    Given nell'armadio ci sono i miei capi:
      | nome           | tipo     | colore | occasioni |
      | Felpa grigia   | Felpa    | grigio | sport     |
      | Leggings neri  | Leggings | nero   | sport     |
    When apre l'app
    Then vede "Con quello che hai"
    And l'outfit del giorno contiene "Felpa grigia, Leggings neri"

  # --- Lo indosso e diario ---

  @B34 @AC-08.1 @AC-08.2
  Scenario: "Lo indosso" segna l'outfit nel diario di oggi
    Given l'app è aperta sulla pagina "Oggi"
    And si ricorda l'outfit del giorno
    When tocca il pulsante "Lo indosso"
    Then compare l'avviso "Segnato nel diario dei look ✓"
    And vede "L'outfit che hai scelto"
    And il diario nel telefono ha 1 look, di oggi, con i capi dell'outfit del giorno

  @B35 @AC-08.6
  Scenario: Il look di oggi resta dopo aver ricaricato la pagina
    Given l'app è aperta sulla pagina "Oggi"
    And ha toccato il pulsante "Lo indosso"
    When ricarica la pagina
    Then vede "L'outfit che hai scelto"

  @B36 @AC-08.4
  Scenario: Il diario mostra i look dal più recente, con la data in italiano
    Given nel diario ci sono i look:
      | quando       | capi                          |
      | 3 giorni fa  | Abito mattone, Décolleté nere |
      | ieri         | T-shirt bianca, Jeans dritti  |
    And l'app è aperta sulla pagina "Outfit"
    When tocca la scheda "📔 Diario"
    Then il diario mostra in quest'ordine i giorni "ieri, 3 giorni fa"
    And il look di "ieri" mostra "T-shirt bianca, Jeans dritti"

  @B37 @AC-08.4
  Scenario: Il diario mostra al massimo 14 giorni
    Given nel diario ci sono look per 20 giorni di fila fino a ieri
    And l'app è aperta sulla pagina "Outfit"
    When tocca la scheda "📔 Diario"
    Then il diario mostra 14 giorni

  @B38 @AC-08.5
  Scenario: Senza look il diario spiega come riempirlo
    Given l'app è aperta sulla pagina "Outfit"
    When tocca la scheda "📔 Diario"
    Then vede "Quando tocchi \"Lo indosso\" o fotografi il tuo look, me lo ricordo qui."

  # --- Crea: occasione e stile ---

  @B39 @AC-10.1 @AC-10.2
  Scenario Outline: Scegliendo occasione "<occasione>" e stile "<stile>" le proposte si aggiornano
    Given l'app è aperta sulla pagina "Outfit"
    And ha scelto l'occasione "<occasione>"
    When sceglie lo stile "<stile>"
    Then le scelte "<occasione>" e "<stile>" sono evidenziate
    And vede da 1 a 3 proposte
    And ogni proposta dice "Adatto a: <adatto>."
    And la riga del meteo dice "Salerno, 20°" e il numero di proposte

    Examples:
      | occasione    | stile     | adatto       |
      | Sport        | Sportivo  | sport        |
      | Serata       | Romantico | serata       |
      | Tempo libero | Casual    | tempo libero |

  @B40 @AC-10.3
  Scenario: Con lo stile "Sportivo" la prima proposta usa capi sportivi
    Given l'app è aperta sulla pagina "Outfit"
    And ha scelto l'occasione "Tempo libero"
    When sceglie lo stile "Sportivo"
    Then la prima proposta contiene uno tra "Felpa grigia, Leggings neri, Piumino blu notte, Sneakers bianche"

  @B41 @AC-10.4
  Scenario: Con pochi capi per l'occasione compare l'avviso "con quello che hai"
    Given nell'armadio ci sono i miei capi:
      | nome           | tipo      | colore | occasioni |
      | Camicia bianca | Camicia   | bianco | lavoro    |
      | Pantaloni neri | Pantaloni | nero   | lavoro    |
    And l'app è aperta sulla pagina "Outfit"
    When sceglie l'occasione "Cerimonia"
    Then vede "ti propongo comunque qualcosa con quello che hai"

  # --- preferiti ---

  @B42 @AC-10.5
  Scenario: "♡ Salva" mette la proposta tra i preferiti
    Given l'app è aperta sulla pagina "Outfit"
    When tocca "♡ Salva" sulla proposta 1
    Then la proposta 1 dice "♥ Salvato"
    And compare l'avviso "Salvato nei preferiti"
    And nel telefono c'è 1 outfit preferito

  @B43 @AC-10.5
  Scenario: I preferiti si vedono nel Diario anche dopo aver ricaricato la pagina
    Given l'app è aperta sulla pagina "Outfit"
    And ha toccato "♡ Salva" sulla proposta 1
    And ha ricaricato la pagina
    When apre la scheda "📔 Diario" di Outfit
    Then vede "Outfit che hai salvato ♥"
    And vede "Lavoro, classico"

  @B44 @AC-10.5
  Scenario: Toccando di nuovo "♥ Salvato" l'outfit esce dai preferiti
    Given l'app è aperta sulla pagina "Outfit"
    And ha toccato "♡ Salva" sulla proposta 1
    When tocca "♥ Salvato" sulla proposta 1
    Then compare l'avviso "Tolto dai preferiti"
    And la proposta 1 dice "♡ Salva"
    And nel telefono c'è 0 outfit preferito
