# FitMood AI – regole del progetto

## Con l'utente
- Parla SEMPRE in italiano, in modo semplice: l'utente non programma, ma fa la tester di mestiere e vuole imparare
  (spiega le scelte, non fare solo tu).
- Guidala un passo alla volta; quando serve un'azione sua (GitHub, Supabase…), spiega dove toccare e chiedi uno screenshot se si blocca.
- Le prove si aggiungono e si eseguono SOLO quando lo chiede lei: consumano token. Dopo una modifica fai solo il controllo veloce della sintassi.

## Il progetto
- "FitMood AI – Il tuo armadio. Infiniti outfit.": personal stylist digitale nel telefono (idea completa in `docs/idea.md`).
- Vincolo: **nessun servizio a pagamento**. L'AI gira nel browser del telefono (modelli open source scaricati dal sito),
  gli outfit nascono da regole di stile. Niente prova virtuale realistica: al suo posto un collage.
- Privacy: foto e misure sono dati personali delicati. Vanno analizzate sul telefono, mai condivise; "cancella tutto" sempre disponibile.
- Sito su GitHub Pages (cartella `sito/`). Dalla Fase 2: dati e accessi su Supabase (piano gratuito), come la Biblioteca.
- Fasi: 1 prototipo (fatto, dati di esempio) · 2 guardaroba + outfit · 3 video, silhouette, armocromia · 4 prova virtuale (collage), shopping, tendenze · 5 abbonamenti, social, partner.
- Stile: minimal, elegante, premium, prima il telefono. Colori #181818 #F7F4EE #D9C3A8 #A3AA97 #FFFFFF.
  Caratteri Fraunces (titoli) e Manrope (testo) salvati nel sito, niente Google Fonts.

## Agenti (solo su richiesta)
- Tester "Elisa": `.claude/agents/tester.md`
- Project manager "Giovanna": `.claude/agents/project-manager.md` (documenti in `docs/`)
- Architetto "Donato": `.claude/agents/architetto.md` (documenti in `docs/architettura/`)
