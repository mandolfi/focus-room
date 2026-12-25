# Focus Room: design

Le voci con **(scelta mia)** non le abbiamo discusse: controllale.

## Cos'è e perché
Una stanza nel browser per concentrarsi: sfondo, audio, pomodoro e pochi widget, senza aprire altre schede.
Pubblica, gratuita, senza registrazione. Si apre e si usa subito.

**Riuscita:** in meno di un minuto scelgo una stanza, scrivo il goal e sto lavorando.

**Non obiettivi:** account, sincronizzazione tra dispositivi, video a caso da un canale YouTube, meteo, notizie, chat.
**Da evitare:** un'interfaccia che distrae, o un gioco che chiede più attenzione del lavoro.

## Il giro principale
1. Scelgo una **stanza** predefinita (sfondo + musica + rumori), poi modificabile.
2. Facoltativo: **mini meditazione** guidata.
3. Scrivo **una cosa sola** (il goal): parte il pomodoro di lavoro.
4. Durante il lavoro la **modalità zen** lascia sfondo, timer e goal.
5. In **pausa** compaiono le distrazioni parcheggiate e un esercizio.
6. A sessione completata arrivano gli XP.

## Funzioni
**Stanza.** 4-5 preset. Widget trascinabili, apribili e chiudibili; posizioni ricordate. Non possono finire fuori schermo.

**Audio.** Musica (piano, jazz, flauto zen, koto) e rumori (spiaggia, pioggia, vento, fiume, bar), combinabili, con volumi separati.
"Viola giapponese" la intendo come koto **(scelta mia)**. L'audio parte solo dopo un clic (limite dei browser).
Playlist o video YouTube da link: player sempre visibile, dominio `youtube-nocookie.com`.
Poche web radio scelte, solo se le condizioni del servizio lo permettono.

**Pomodoro.** Durate di lavoro, pausa breve e pausa lunga modificabili (25/5/15), pausa lunga ogni 4 sessioni **(scelta mia)**.
Resta preciso con la scheda in secondo piano e sopravvive a una ricarica. Se la sessione finisce a pagina chiusa, conta **(scelta mia)**.
Suono a fine fase, notifica del browser se concessa. Pausa, riprendi, annulla. Il goal è facoltativo **(scelta mia)**.

**Parcheggio distrazioni.** Un campo rapido, sempre raggiungibile anche in zen. In pausa mostra la lista, voci da spuntare.

**Meditazione.** 1, 3 o 5 minuti: cerchio che respira, frasi guida a schermo, mantra scritto da me o scelto da una lista.
Senza voce nella prima versione **(scelta mia)**. Sempre saltabile.

**Esercizi in pausa.** Mini esercizi con le mani illustrati, più bere, alzarsi, guardare lontano 20 secondi. Uno alla volta, saltabile.

**XP e gioco.** 1 XP per ogni minuto di una sessione di lavoro completata; annullata = 0.
Si sbloccano oggetti nella stanza: prima piante, poi gattini, poi macchinine. Soglie proposte: 25, 100, 250, poi ogni 250 **(scelta mia)**.
Animazioni piccole, ferme durante il lavoro e con "riduci movimento" attivo.

**Diario.** Ore di concentrazione, sessioni, goal completati, giorni di fila (almeno una sessione al giorno).

**Extra.** Post-it di testo; post-it disegnati con dito, penna o mouse; calcolatrice a quattro operazioni con percentuale.

## Come è fatta
- React + TypeScript con Vite, solo nel browser, pubblicata su Vercel.
- Impostazioni e dati in `localStorage`, disegni in IndexedDB. Niente cookie per i dati. Se la memoria è piena o bloccata, l'app funziona e avvisa.
- Lingue: italiano e inglese **(scelta mia)**.
- Prima il computer; su telefono i widget si impilano, senza trascinamento **(scelta mia)**.
- Audio: file CC0 ospitati con l'app, elenco delle fonti nei crediti. Se per un genere non c'è CC0 di qualità, CC BY con attribuzione **(scelta mia)**.
- Sfondi: immagini a licenza libera, ottimizzate.
- Pagina privacy e note legali (è pubblica; YouTube e radio sono servizi esterni). Nessuna statistica di tracciamento.

## Ponte con Agendo
Focus Room accetta `?goal=Titolo` e precompila il goal, senza far partire il timer da solo.
Il pulsante "Concentrati" sui task è una modifica separata ad Agendo, dopo la pubblicazione. Nessun dato torna ad Agendo.

## Approcci considerati
| | Pro | Contro | Esito |
|---|---|---|---|
| A. Solo browser (React + Vite) | leggera, economica | account richiederebbero un server | **scelta** |
| B. Next.js | pronta per parte server | più complessa del necessario | no |
| C. HTML semplice | partenza rapida | disordinata con molti widget | no |

Pagina separata o dentro Agendo: **separata con ponte**, perché Agendo richiede il login e Focus Room no.

## Ordine di costruzione
1. Stanze, widget, audio, pomodoro, goal, parcheggio, zen.
2. Meditazione, esercizi, XP, diario.
3. Post-it, calcolatrice, YouTube, radio.
4. Pubblicazione e ponte con Agendo.

## Da verificare in costruzione
Disponibilità di audio libero per ogni genere e scaricabilità da questo ambiente; condizioni d'uso delle radio;
dati dell'operatore per le note legali (li fornisci tu).

## Lasciato a chi costruisce
Stile visivo, testi, animazioni, libreria di trascinamento, struttura del codice.
