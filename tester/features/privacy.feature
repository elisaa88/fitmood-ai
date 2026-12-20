# Batteria 🔒 Privacy: informativa, "Cancella tutti i miei dati", copia di sicurezza (scarica e ripristina),
# e testi pericolosi (HTML) che non devono mai diventare codice eseguito.

@privacy
Feature: I miei dati restano miei
  Come persona che salva foto e misure delicate
  voglio vedere cosa esce dal telefono, cancellare tutto e fare una copia
  così mi fido dell'app

  @B70 @AC-16.3
  Scenario: Il profilo mostra la nota privacy e l'informativa
    Given l'app è aperta sulla pagina "Profilo"
    When tocca il pulsante "Leggi l'informativa privacy"
    Then vede "Informativa privacy"
    And vede "solo su questo telefono"
    And vede "Open-Meteo.com"

  @B71 @fumo @AC-16.4 @AC-16.5
  Scenario: "Cancella tutti i miei dati" cancella capi, profilo, diario, preferiti e città
    Given nell'armadio ci sono i miei capi:
      | nome           | tipo      | colore |
      | Camicia rossa  | Camicia   | rosso  |
      | Pantaloni neri | Pantaloni | nero   |
    And ha scelto la stagione "Inverno"
    And ha scelto la silhouette "Pera"
    And ha salvato le misure 168 e "M"
    And nel diario ci sono i look:
      | quando | capi                          |
      | ieri   | Camicia rossa, Pantaloni neri |
    And tra i preferiti c'è l'outfit "Camicia rossa, Pantaloni neri"
    And la città del meteo è "Milano"
    And l'app è aperta sulla pagina "Profilo"
    And alla domanda di conferma risponderà "OK"
    When tocca il pulsante "Cancella tutti i miei dati"
    Then compare l'avviso "Fatto: tutti i tuoi dati sono stati cancellati"
    And nel telefono non c'è nessun capo mio
    And nel telefono non restano dati miei con il nome "fitmood."
    And la palette è tornata quella d'esempio

  @B72 @AC-16.5
  Scenario: Dopo la cancellazione l'armadio torna ai capi d'esempio
    Given nell'armadio ci sono i miei capi:
      | nome          | tipo    | colore |
      | Camicia rossa | Camicia | rosso  |
    And l'app è aperta sulla pagina "Profilo"
    And ha cancellato tutti i suoi dati
    When apre la pagina "Armadio"
    Then il titolo della pagina è "19 capi"
    And vede l'etichetta "Esempio"

  @B73 @AC-16.4
  Scenario: Dopo la cancellazione il Diario non mostra più i preferiti
    Given tra i preferiti c'è l'outfit "T-shirt bianca, Jeans dritti, Sneakers bianche"
    And l'app è aperta sulla pagina "Profilo"
    And ha cancellato tutti i suoi dati
    When apre la scheda "📔 Diario" di Outfit
    Then non vede "Outfit che hai salvato ♥"

  @B74 @AC-16.4
  Scenario: Annullando la conferma non si cancella niente
    Given nell'armadio ci sono i miei capi:
      | nome          | tipo    | colore |
      | Camicia rossa | Camicia | rosso  |
    And ha scelto la stagione "Inverno"
    And l'app è aperta sulla pagina "Profilo"
    And alla domanda di conferma risponderà "Annulla"
    When tocca il pulsante "Cancella tutti i miei dati"
    Then nel telefono restano solo i capi "Camicia rossa"
    And nel telefono la stagione salvata è "inverno", scelta a mano

  # --- copia di sicurezza ---

  @B75 @AC-16.2
  Scenario: "Scarica copia" scarica un file con capi e profilo
    Given nell'armadio ci sono i miei capi:
      | nome           | tipo      | colore |
      | Camicia rossa  | Camicia   | rosso  |
      | Pantaloni neri | Pantaloni | nero   |
    And ha scelto la stagione "Estate"
    And l'app è aperta sulla pagina "Profilo"
    When tocca il pulsante "⬇️ Scarica copia"
    Then si scarica il file "fitmood-armadio-<oggi>.json"
    And la copia contiene i capi "Camicia rossa, Pantaloni neri" e la stagione "estate"
    And compare l'avviso "Copia scaricata"

  @B76 @AC-16.2
  Scenario: "Ripristina" rimette capi, foto e profilo da una copia
    Given una copia di sicurezza con la stagione "autunno" e i capi:
      | nome          | tipo      | colore | foto |
      | Gonna salvia  | Gonna     | salvia | sì   |
      | Sneakers nere | Sneakers  | nero   |      |
    And l'app è aperta sulla pagina "Profilo"
    When ripristina la copia di sicurezza
    Then compare l'avviso "Ripristinato ✓ 2 capi aggiunti"
    And nel telefono restano solo i capi "Gonna salvia, Sneakers nere"
    And il capo "Gonna salvia" nel telefono ha una foto
    And nel telefono la stagione salvata è "autunno", scelta a mano

  @B77 @AC-16.2
  Scenario: Un file che non è una copia di FitMood viene rifiutato
    Given un file JSON qualsiasi che non è una copia di FitMood
    And l'app è aperta sulla pagina "Profilo"
    When ripristina la copia di sicurezza
    Then compare l'avviso "Questo file non è una copia di FitMood."
    And nel telefono non c'è nessun capo mio

  # --- testi pericolosi ---

  @B78 @AC-03.7
  Scenario: Un nome con codice HTML resta testo e non viene eseguito
    Given ha aperto la scheda "Aggiungi a mano"
    And ha compilato la scheda così:
      | categoria | Top                                                  |
      | colore    | rosso                                                |
      | nome      | <img src=x onerror=__attacco=1>Maglia |
    When tocca il pulsante "Salva nel mio armadio"
    Then vede il capo "<img src=x onerror=__attacco=1>Maglia"
    And nessun codice nascosto è stato eseguito

  @B79 @AC-16.2
  Scenario: Una copia di sicurezza con codice HTML nel colore non esegue codice
    Given una copia di sicurezza con un capo il cui colore è "<img src=x onerror=__attacco=1>"
    And l'app è aperta sulla pagina "Profilo"
    And ha ripristinato la copia di sicurezza
    When apre la pagina "Oggi"
    Then nessun codice nascosto è stato eseguito
