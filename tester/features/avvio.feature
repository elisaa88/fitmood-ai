# Batteria 🚪 Avvio e navigazione, scritta in Gherkin (Given / When / Then).
# Regole di scrittura (valgono per tutte le batterie):
#   - parole chiave in inglese, frasi in italiano;
#   - un solo When per scenario (una sola azione dell'utente); i Given preparano, i Then controllano;
#   - ogni scenario ha il suo numero di prova (@B01…), lo stesso della dashboard,
#     i criteri di accettazione di Giovanna che verifica (@AC-1.1…, vedi docs/requisiti.md) e @fumo se gira sempre;
#   - ogni scenario parte da un telefono nuovo: niente capi, niente profilo. Il meteo è finto (20°, sereno) se non si dice altro.

@avvio
Feature: Avvio dell'app e navigazione
  Come persona che apre FitMood per la prima volta
  voglio capire subito cosa offre e muovermi tra le pagine
  così posso iniziare anche senza aver aggiunto i miei capi

  @B01 @fumo @AC-01.1
  Scenario: Al primo avvio compare il benvenuto con i capi d'esempio
    Given un telefono senza capi miei
    When apre l'app
    Then vede "Il tuo armadio."
    And vede "Infiniti outfit."
    And il benvenuto mostra un mosaico di 6 capi d'esempio
    And vede il pulsante "Inizia"

  @B02 @AC-01.2
  Scenario: Toccando "Inizia" si arriva alla pagina Oggi con la barra in basso
    Given un telefono senza capi miei
    And ha aperto l'app
    When tocca il pulsante "Inizia"
    Then vede "Cosa indossi oggi?"
    And la barra in basso ha i pulsanti:
      | Oggi                     |
      | Armadio                  |
      | Aggiungi al tuo armadio  |
      | Outfit                   |
      | Profilo                  |

  @B03 @AC-01.3
  Scenario: Con almeno un capo mio l'app si apre direttamente su Oggi
    Given nell'armadio ci sono i miei capi:
      | nome          | tipo    | colore |
      | Camicia rossa | Camicia | rosso  |
    When apre l'app
    Then vede "Cosa indossi oggi?"
    And non vede il pulsante "Inizia"

  @B04 @AC-13.1
  Scenario Outline: Le schede di Outfit cambiano titolo e si evidenziano (<scheda>)
    Given l'app è aperta sulla pagina "Outfit"
    When tocca la scheda "<scheda>"
    Then il titolo della pagina è "<titolo>"
    And la scheda "<scheda>" è evidenziata

    Examples:
      | scheda     | titolo                |
      | ✨ Crea    | Per quale occasione?  |
      | 🧳 Valigia | Prepara la valigia    |
      | 📔 Diario  | Cosa hai indossato    |

  @B05 @AC-13.2
  Scenario: Da Oggi "Parti? Prepara la valigia" apre Outfit → Valigia
    Given l'app è aperta sulla pagina "Oggi"
    When tocca il pulsante "Parti? Prepara la valigia"
    Then il titolo della pagina è "Prepara la valigia"
    And la scheda "🧳 Valigia" è evidenziata

  @B06 @AC-17.1
  Scenario: La prova virtuale per ora mostra solo un avviso
    Given l'app è aperta sulla pagina "Outfit"
    When tocca il primo pulsante "Prova virtuale"
    Then compare l'avviso "La prova virtuale arriva nella Fase 4"
