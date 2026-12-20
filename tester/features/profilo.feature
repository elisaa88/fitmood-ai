# Batteria 🎨 Profilo: stagione (armocromia) e silhouette scelte a mano, misure facoltative.
# Le stesse cose fatte con il selfie o la foto intera (AI) sono nella batteria ai.feature.

@profilo
Feature: Il mio profilo di stile
  Come persona che vuole colori e tagli adatti a sé
  voglio indicare la mia stagione e la mia silhouette, anche senza foto
  così gli outfit usano la mia palette

  @B61 @AC-14.1
  Scenario: Senza stagione il profilo invita a scoprire la palette
    Given l'app è aperta sulla pagina "Oggi"
    When apre la pagina "Profilo"
    Then vede "Scopri la tua palette"
    And vede "Luce naturale, vicino a una finestra"
    And vede i pulsanti "📸 Fai un selfie, Dalla galleria"
    And vede "La conosci già? Sceglila tu"
    And le stagioni proposte sono "Primavera, Estate, Autunno, Inverno"

  @B62 @AC-14.2 @AC-14.5
  Scenario Outline: Scegliendo a mano la stagione <stagione> si salva subito con la sua palette
    Given l'app è aperta sulla pagina "Profilo"
    When tocca la stagione "<stagione>"
    Then compare l'avviso "La tua stagione: <stagione>"
    And vede "scelta da te"
    And vede 8 colori in "I tuoi colori" e 3 in "Da evitare vicino al viso"
    And tra "I tuoi colori" c'è "<un colore>"
    And nel telefono la stagione salvata è "<chiave>", scelta a mano

    Examples:
      | stagione  | chiave    | un colore |
      | Primavera | primavera | giallo    |
      | Estate    | estate    | lilla     |
      | Autunno   | autunno   | senape    |
      | Inverno   | inverno   | fucsia    |

  @B63 @AC-14.5
  Scenario: Con una stagione scelta si può cambiare stagione o rifare il selfie
    Given ha scelto la stagione "Estate"
    And l'app è aperta sulla pagina "Profilo"
    When tocca la stagione "Autunno"
    Then vede "Cambia stagione"
    And vede i pulsanti "📸 Selfie, Dalla galleria"
    And nel telefono la stagione salvata è "autunno", scelta a mano

  @B64 @AC-14.7
  Scenario: Su Oggi la scheda profilo mostra la stagione scelta
    Given ha scelto la stagione "Inverno"
    And l'app è aperta sulla pagina "Profilo"
    When apre la pagina "Oggi"
    Then vede "La tua palette: Inverno"

  @B65 @AC-14.6
  Scenario: Gli outfit dicono quali capi sono nella mia palette
    Given ha scelto la stagione "Inverno"
    And nell'armadio ci sono i miei capi:
      | nome            | tipo      | colore |
      | Camicia fucsia  | Camicia   | fucsia |
      | Pantaloni neri  | Pantaloni | nero   |
      | Sneakers nere   | Sneakers  | nero   |
    When apre l'app
    Then il perché dell'outfit del giorno contiene "nella tua palette Inverno"

  @B66 @AC-15.1
  Scenario: Senza silhouette il profilo propone foto o scelta a mano
    Given l'app è aperta sulla pagina "Oggi"
    When apre la pagina "Profilo"
    Then vede "Scopri la tua silhouette"
    And vede "In piedi, di fronte, dalla testa almeno alle ginocchia."
    And vede i pulsanti "📷 Scatta"
    And le silhouette proposte sono "Clessidra, Pera, Triangolo invertito, Rettangolo, Mela"

  @B67 @AC-15.2
  Scenario Outline: Scegliendo a mano la silhouette <forma> compaiono descrizione e 3 consigli
    Given l'app è aperta sulla pagina "Profilo"
    When tocca la silhouette "<forma>"
    Then compare l'avviso "La tua silhouette: <forma>"
    And vede "Scelta da te"
    And vede "<descrizione>"
    And la silhouette ha 3 consigli di stile

    Examples:
      | forma               | descrizione                     |
      | Clessidra           | Detta anche a X                 |
      | Pera                | Detta anche triangolo o A       |
      | Triangolo invertito | Detta anche a V                 |
      | Rettangolo          | Detta anche a H o banana        |
      | Mela                | Detta anche ovale o O           |

  @B68 @AC-15.5
  Scenario: La silhouette si può cambiare in ogni momento
    Given ha scelto la silhouette "Pera"
    And l'app è aperta sulla pagina "Profilo"
    When tocca la silhouette "Mela"
    Then vede "Cambia silhouette"
    And nel telefono la silhouette salvata è "ovale", scelta a mano

  @B69 @AC-16.2
  Scenario: Le misure si salvano solo sul telefono e restano dopo aver ricaricato
    Given l'app è aperta sulla pagina "Profilo"
    When scrive le misure:
      | altezza | 168 |
      | taglia  | M   |
    Then compare l'avviso "Misure salvate su questo telefono ✓"
    And dopo aver ricaricato la pagina, nel Profilo le misure sono 168 e "M"
