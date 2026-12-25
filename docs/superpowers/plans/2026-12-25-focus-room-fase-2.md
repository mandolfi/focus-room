# Focus Room, fase 2: meditazione, esercizi, XP, diario

Spec: `docs/superpowers/specs/2026-12-25-focus-room-design.md`. Test prima del codice.

1. `domain/progress.ts`: registro delle sessioni di lavoro completate, senza doppioni (chiave: istante di fine),
   XP = minuti, soglie 25, 100, 250, poi ogni 250, giorni di fila (validi se l'ultimo è oggi o ieri).
2. Premi nella stanza (`widgets/Shelf.tsx`, disegni SVG propri): piante, poi gattini, poi macchinine, tre per tipo,
   poi si ricomincia. Nascosti in zen, fermi durante il lavoro e con "riduci movimento".
3. Diario (`widgets/Diary.tsx`): XP, prossimo premio, ore, sessioni, goal, giorni di fila.
4. Meditazione (`widgets/Meditation.tsx`): 1, 3, 5 minuti, respiro 4+6 secondi, frasi a schermo, mantra proprio o da lista, sempre saltabile.
5. Esercizi in pausa (`widgets/Exercises.tsx`): mani illustrate, più bere, alzarsi, guardare lontano; uno alla volta.
6. Revisione finale, pubblicazione.
