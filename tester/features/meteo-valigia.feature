# Batteria 🌤️ Meteo e valigia. Open-Meteo NON si chiama mai davvero: le risposte sono finte (tester/steps/aiuti.js),
# così le prove danno sempre lo stesso risultato e funzionano anche senza internet.
# Città finte disponibili: Milano, Milano Marittima, Milanówek, Parigi, Roma, Salerno.

@meteo-valigia
Feature: Meteo vero e valigia
  Come persona che si veste in base al tempo
  voglio il meteo della mia città e una valigia pronta per i viaggi
  così gli outfit sono adatti alla temperatura

  # --- meteo ---

  @B45 @AC-11.1 @AC-11.6
  Scenario: Alla prima apertura il meteo è quello di Salerno
    Given il meteo di adesso è 20° e sereno, minima 14° e massima 22°
    And ha aperto l'app
    When tocca il pulsante "Inizia"
    Then la scheda meteo mostra "Salerno", "20°" e "Sereno · 14°/22° · clima mite"
    And il meteo è stato chiesto per latitudine 40.6824 e longitudine 14.7681

  @B46 @AC-11.1
  Scenario Outline: Il consiglio del meteo cambia con il tempo (<tempo>)
    Given il meteo di adesso è <gradi>° e <tempo>
    And l'app è aperta sulla pagina "Armadio"
    When apre la pagina "Oggi"
    Then la scheda meteo mostra il consiglio "<consiglio>"

    Examples:
      | gradi | tempo    | consiglio                 |
      | 16    | pioggia  | prendi l'ombrello         |
      | 8     | sereno   | copriti bene              |
      | 15    | nuvoloso | meglio qualcosa sopra     |
      | 30    | sereno   | fa caldo: tessuti leggeri |

  @B47 @AC-11.2 @AC-11.6
  Scenario: Cercando una città vedo fino a 5 risultati con regione e nazione
    Given l'app è aperta sulla pagina "Oggi"
    And ha aperto la scheda del meteo
    And ha scritto la città "Mil"
    When tocca il pulsante "Cerca"
    Then i risultati della ricerca sono:
      | città            | dove                     |
      | Milano           | Lombardia, Italia        |
      | Milano Marittima | Emilia-Romagna, Italia   |
      | Milanówek        | Masovia, Polonia         |
    And la ricerca ha inviato solo il nome "Mil"
    And vede "Dati meteo: Open-Meteo.com"

  @B48 @AC-11.2
  Scenario: Scegliendo una città il meteo si aggiorna
    Given l'app è aperta sulla pagina "Oggi"
    And ha aperto la scheda del meteo
    And ha cercato la città "Milano"
    When sceglie il risultato "Milano"
    Then compare l'avviso "Meteo di Milano ✓"
    And la scheda meteo mostra "Milano"
    And il meteo è stato chiesto per latitudine 45.46427 e longitudine 9.18951

  @B49 @AC-11.4
  Scenario: La città scelta resta dopo aver ricaricato la pagina
    Given l'app è aperta sulla pagina "Oggi"
    And ha scelto la città "Roma" dalla scheda del meteo
    When ricarica la pagina
    Then la scheda meteo mostra "Roma"

  @B50 @AC-11.3 @AC-11.6
  Scenario: Con il permesso, "Usa la mia posizione" usa le coordinate arrotondate
    Given il telefono è a latitudine 45.464211 e longitudine 9.191383 e dà il permesso
    And l'app è aperta sulla pagina "Oggi"
    And ha aperto la scheda del meteo
    When tocca "Usa la mia posizione"
    Then la scheda meteo mostra "La tua posizione"
    And il meteo è stato chiesto per latitudine 45.46 e longitudine 9.19

  @B51 @AC-11.3
  Scenario: Senza permesso l'app chiede di cercare la città
    Given il telefono non dà il permesso per la posizione
    And l'app è aperta sulla pagina "Oggi"
    And ha aperto la scheda del meteo
    When tocca "Usa la mia posizione"
    Then compare l'avviso "Posizione non disponibile: cerca la città."

  @B52 @fumo @AC-11.5
  Scenario: Senza rete l'app usa 15° e gli outfit funzionano lo stesso
    Given la rete non funziona
    And ha aperto l'app
    When tocca il pulsante "Inizia"
    Then la scheda meteo mostra "15°" e "meteo non disponibile: uso 15°"
    And l'outfit del giorno ha almeno 2 capi

  @B53 @AC-11.7
  Scenario Outline: Il meteo si riscarica solo se quello salvato ha più di 30 minuti (<età> minuti)
    Given nel telefono c'è il meteo di "Salerno" salvato <età> minuti fa
    When apre l'app
    Then il meteo è stato chiesto <volte> volte

    Examples:
      | età | volte |
      | 10  | 0     |
      | 40  | 1     |

  @B54 @AC-16.2
  Scenario: Al servizio meteo arrivano solo coordinate o nome della città, mai altri dati
    Given nell'armadio ci sono i miei capi:
      | nome          | tipo    | colore |
      | Camicia rossa | Camicia | rosso  |
    And ha scelto la stagione "Inverno"
    When apre l'app
    Then ogni richiesta al meteo contiene solo i campi "latitude, longitude, current, daily, timezone, forecast_days"

  # --- valigia ---

  @B55 @fumo @AC-12.1 @AC-12.2 @AC-12.3
  Scenario: La valigia propone un outfit per giorno con il meteo previsto
    Given le previsioni dei prossimi giorni sono:
      | giorno | massima | tempo   |
      | 1      | 12      | pioggia |
      | 2      | 16      | sereno  |
      | 3      | 21      | sereno  |
    And l'app è aperta sulla scheda "🧳 Valigia" di Outfit
    And ha scritto la destinazione "Parigi"
    And ha scelto 3 giorni
    When tocca il pulsante "Prepara la valigia"
    Then la valigia ha 3 giorni
    And i giorni della valigia sono:
      | giorno   | meteo  | occasione    |
      | Giorno 1 | 🌧️ 12° | Tempo libero |
      | Giorno 2 | ☀️ 16° | Tempo libero |
      | Giorno 3 | ☀️ 21° | Serata       |
    And vede la frase "Per 3 giorni a Parigi ti bastano" con il numero dei capi usati
    And vede "Previsioni: Open-Meteo.com"

  @B56 @AC-12.1
  Scenario Outline: Si possono scegliere <giorni> giorni
    Given l'app è aperta sulla scheda "🧳 Valigia" di Outfit
    And ha scelto <giorni> giorni
    When tocca il pulsante "Prepara la valigia"
    Then la valigia ha <giorni> giorni

    Examples:
      | giorni |
      | 2      |
      | 5      |
      | 7      |

  @B57 @AC-12.4
  Scenario: Se la città non esiste l'app usa 15° per tutti i giorni
    Given l'app è aperta sulla scheda "🧳 Valigia" di Outfit
    And ha scritto la destinazione "Atlantide"
    When tocca il pulsante "Prepara la valigia"
    Then vede "Non trovo «Atlantide»: uso 15° per tutti i giorni."
    And la valigia ha 3 giorni a 15°

  @B58 @AC-12.4
  Scenario: Senza rete la valigia si prepara lo stesso con 15°
    Given la rete non funziona
    And l'app è aperta sulla scheda "🧳 Valigia" di Outfit
    When tocca il pulsante "Prepara la valigia"
    Then vede "Previsioni non disponibili: uso 15° per tutti i giorni."
    And la valigia ha 3 giorni a 15°

  @B59 @AC-12.5
  Scenario: Senza destinazione l'app chiede dove vai
    Given l'app è aperta sulla scheda "🧳 Valigia" di Outfit
    And ha scritto la destinazione ""
    When tocca il pulsante "Prepara la valigia"
    Then compare l'avviso "Scrivi dove vai."

  @B60 @AC-12.5
  Scenario: Con troppi pochi capi la valigia non si può preparare
    Given nell'armadio ci sono i miei capi:
      | nome          | tipo    | colore |
      | Camicia rossa | Camicia | rosso  |
    And l'app è aperta sulla scheda "🧳 Valigia" di Outfit
    When tocca il pulsante "Prepara la valigia"
    Then vede "Servono più capi nel tuo armadio per preparare la valigia."
