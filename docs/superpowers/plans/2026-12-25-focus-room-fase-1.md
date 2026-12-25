# Focus Room, fase 1: piano di implementazione

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** una Focus Room usabile online: stanze, widget trascinabili, mixer audio, pomodoro con goal, parcheggio distrazioni, modalità zen.

**Architecture:** app solo browser. La logica sta in funzioni pure (`src/domain/`), testate senza React; i componenti leggono e scrivono uno stato salvato in `localStorage`.

**Tech Stack:** Vite 8, React 19.3, TypeScript ^5, Vitest 5, Testing Library, jsdom, Vercel. Nessuna libreria di trascinamento o di stato.

**Spec:** `docs/superpowers/specs/2026-12-25-focus-room-design.md`

Fasi successive, con un piano ciascuna: (2) meditazione, esercizi, XP, diario; (3) post-it, calcolatrice, YouTube, radio; (4) ponte con Agendo.

## Global Constraints

- Nessun server, account, cookie per i dati o statistiche di tracciamento.
- Dati in `localStorage`, chiavi con prefisso `focusroom.`.
- Ogni testo visibile passa da `t()`, in italiano e inglese.
- Pomodoro 25/5/15 minuti, pausa lunga ogni 4 sessioni, tutto modificabile.
- L'audio parte solo dopo un clic.
- Audio CC0 (o CC BY con attribuzione), ogni file elencato nei crediti.
- Sotto i 768 px i widget si impilano e non si trascinano.
- Messaggi di commit in italiano.

## Review Focus

- `localStorage` bloccato, pieno o con JSON corrotto: l'app parte con i valori iniziali e avvisa (Task 1).
- Finestra rimpicciolita con widget salvati fuori schermo: rientrano (Task 2).
- Scheda in background o computer in sospensione: il timer segue l'orologio, non i tick (Task 4).
- Durata vuota, 0, negativa o enorme: ricondotta a 1-180 minuti (Task 4).
- File audio che non carica: quel canale si segnala, gli altri continuano (Task 6).

## File

| File | Contenuto |
|---|---|
| `src/domain/storage.ts` | lettura e scrittura sicura |
| `src/domain/layout.ts` | posizioni dei widget |
| `src/domain/pomodoro.ts` | stati del timer |
| `src/domain/rooms.ts`, `audio.ts` | preset e catalogo audio |
| `src/i18n/{t.ts,it.ts,en.ts}` | testi |
| `src/components/Widget.tsx` | cornice trascinabile |
| `src/widgets/{Timer,Mixer,Parking}.tsx` | widget |
| `src/App.tsx` | composizione, zen |
| `public/{audio,backgrounds}/`, `CREDITS.md` | risorse |

---

### Task 1: Progetto, salvataggio sicuro, testi

**Files:** Create: progetto Vite `react-ts` nella cartella, `src/domain/storage.ts`, `src/i18n/*`; Test: `src/domain/storage.test.ts`, `src/i18n/t.test.ts`

**Interfaces — Produces:**
- `load<T>(key: string, fallback: T, isValid: (v: unknown) => v is T): T`
- `save(key: string, value: unknown): boolean` (false se non riesce)
- `type Lang = 'it'|'en'`; `detectLang(nav: string): Lang`; `t(lang: Lang, key: MessageKey): string`

- [ ] **Step 1:** crea il progetto (`npm create vite@latest . -- --template react-ts`, senza cancellare `docs/`), aggiungi vitest, jsdom, Testing Library e lo script `"test": "vitest run"`.
- [ ] **Step 2:** scrivi i test.

```ts
const isNum = (v: unknown): v is number => typeof v === 'number'
it('JSON corrotto: valore iniziale', () => { localStorage.setItem('focusroom.x', '{'); expect(load('x', 7, isNum)).toBe(7) })
it('tipo sbagliato: valore iniziale', () => { localStorage.setItem('focusroom.x', '"a"'); expect(load('x', 7, isNum)).toBe(7) })
it('quota piena: false, nessuna eccezione', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota') })
  expect(save('x', 1)).toBe(false)
})
it('lingua', () => { expect(detectLang('it-IT')).toBe('it'); expect(detectLang('de-DE')).toBe('en') })
```

- [ ] **Step 3:** `npm test`, atteso FAIL (moduli mancanti).
- [ ] **Step 4:** implementa; `en.ts` è tipizzato `Record<MessageKey, string>` con `MessageKey = keyof typeof it`.
- [ ] **Step 5:** `npm test && npm run build` PASS; commit `Progetto, salvataggio e testi`.

### Task 2: Widget trascinabili

**Files:** Create: `src/domain/layout.ts`, `src/components/Widget.tsx`; Test: `src/domain/layout.test.ts`, `src/components/Widget.test.tsx`

**Interfaces — Consumes:** `load`, `save`. **Produces:**
- `type WidgetId = 'timer'|'mixer'|'parking'`; `interface Box { x: number; y: number; open: boolean }`; `type Layout = Record<WidgetId, Box>`
- `clamp(box: Box, size: {w: number; h: number}, view: {w: number; h: number}): Box`
- `<Widget id title box onMove={(x, y) => void} onClose={() => void}>`

- [ ] **Step 1:** test di `clamp` con size 200×100 e view 800×600: `(900,700)` → `(600,500)`; `(-50,-50)` → `(0,0)`; view 150×80 → `(0,0)`. Test di `Widget`: trascinando la barra di 30,40 `onMove` riceve la posizione sommata; il bottone chiudi chiama `onClose`.
- [ ] **Step 2:** `npm test`, FAIL.
- [ ] **Step 3:** implementa con Pointer Events e `setPointerCapture`; ri-applica `clamp` al `resize`; sotto 768 px niente posizione assoluta.
- [ ] **Step 4:** PASS; commit `Widget trascinabili`.

### Task 3: Stanze e sfondi

**Files:** Create: `src/domain/audio.ts`, `src/domain/rooms.ts`, `public/backgrounds/*`, `CREDITS.md`; Test: `src/domain/rooms.test.ts`

**Interfaces — Produces:**
- `type ChannelId = 'piano'|'jazz'|'flute'|'koto'|'beach'|'rain'|'wind'|'river'|'bar'`
- `type Mix = Partial<Record<ChannelId, number>>` (volume 0-1)
- `interface Room { id: string; nameKey: MessageKey; background: string; mix: Mix }`; `ROOMS: Room[]`

- [ ] **Step 1:** test: `ROOMS.length` tra 4 e 5; id unici; ogni `background` esiste in `public/`; ogni volume tra 0 e 1; ogni `nameKey` è in `it` e `en`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** stanze: Biblioteca piovosa (piano+rain), Jazz café (jazz+bar), Giardino zen (flute+river), Spiaggia (beach), Notte di koto (koto+wind). Immagini a licenza libera, WebP, max 2560 px e 400 KB; fonte e licenza in `CREDITS.md`. Se i siti sono bloccati, chiedi a Marco di consentirli.
- [ ] **Step 4:** PASS; commit `Stanze e sfondi`.

### Task 4: Pomodoro (logica)

**Files:** Create: `src/domain/pomodoro.ts`; Test: `src/domain/pomodoro.test.ts`

**Interfaces — Produces:**
- `interface Durations { work: number; short: number; long: number; every: number }` (minuti)
- `interface Timer { phase: 'work'|'short'|'long'; status: 'idle'|'running'|'paused'; endsAt: number|null; leftMs: number; done: number; goal: string }`
- `sanitize(d: Partial<Durations>): Durations` (1-180, `every` 1-12, predefiniti 25/5/15/4)
- `start(t, d, now, goal?)`, `pause(t, now)`, `resume(t, now)`, `cancel(t, d)`: `Timer`
- `tick(t, d, now): { timer: Timer; completed: null | { phase: Timer['phase']; minutes: number; goal: string; at: number } }`

- [ ] **Step 1:** test con `d = {work:25,short:5,long:15,every:4}`:
  - avvio a 0: `endsAt === 1_500_000`
  - `tick` a 1_499_999: `completed === null`
  - `tick` a 9_000_000 (sospensione): un solo `completed` work di 25 minuti, `at === 1_500_000`, nuova fase `short`, `status 'idle'`
  - la quarta sessione porta a `long`
  - pausa a 60_000, ripresa a 600_000: `endsAt === 2_040_000`
  - `cancel`: nessun conteggio, `done` invariato
  - `sanitize({work: 0, short: -3, long: 999, every: NaN})` → `{work:1, short:1, long:180, every:4}`
- [ ] **Step 2:** FAIL. - [ ] **Step 3:** implementa come funzioni pure. - [ ] **Step 4:** PASS; commit `Logica del pomodoro`.

### Task 5: Widget timer con goal

**Files:** Create: `src/widgets/Timer.tsx`, `src/hooks/usePomodoro.ts`; Test: `src/widgets/Timer.test.tsx`

**Interfaces — Consumes:** Task 1 e 4. **Produces:** `usePomodoro(): { timer, durations, setDurations, start(goal: string), pause(), resume(), cancel() }`

- [ ] **Step 1:** test con fake timers: scrivo "Scrivere il capitolo", premo avvia → goal visibile e `25:00`; avanzo 60 s → `24:00`; rimonto il componente → stesso tempo e goal; avvio con goal vuoto funziona; a fine fase compare la proposta di pausa.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** implementa; ricalcola anche su `visibilitychange`; suono breve con Web Audio; chiedi il permesso notifiche al primo avvio, mai al caricamento; titolo della scheda con il tempo.
- [ ] **Step 4:** PASS; commit `Timer con goal`.

### Task 6: Mixer audio

**Files:** Create: `src/widgets/Mixer.tsx`, `src/hooks/useMixer.ts`, `public/audio/*.mp3`; Modify: `src/domain/audio.ts`, `CREDITS.md`; Test: `src/widgets/Mixer.test.tsx`

**Interfaces — Consumes:** `ChannelId`, `Mix`. **Produces:** `useMixer(mix: Mix): { playing: boolean; play(): void; stop(): void; setVolume(c: ChannelId, v: number): void; failed: ChannelId[] }`

- [ ] **Step 1:** test (con `HTMLMediaElement.play` simulato): al caricamento `play` mai chiamato; premendo play partono solo i canali con volume > 0; l'errore di `rain` lo mette in `failed` e gli altri suonano; il volume è salvato.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** un elemento `Audio` in loop per canale, creato solo quando serve.
- [ ] **Step 4:** recupera i file (MP3, loop senza stacco, max 3 MB l'uno). Se le fonti sono bloccate, chiedi a Marco di consentirle; non usare file di licenza non verificata. Test: ogni `ChannelId` ha un file e una riga in `CREDITS.md`.
- [ ] **Step 5:** PASS; commit `Mixer audio`.

### Task 7: Parcheggio distrazioni, zen, composizione

**Files:** Create: `src/widgets/Parking.tsx`; Modify: `src/App.tsx`, `src/index.css`; Test: `src/App.test.tsx`

**Interfaces — Consumes:** tutto il precedente. Voci salvate: `{ id: string; text: string; done: boolean }[]`.

- [ ] **Step 1:** test: in lavoro mixer e altri widget hanno la classe `zen-hidden`, timer e goal no; il campo rapido resta usabile; Invio aggiunge la voce, testo di soli spazi ignorato; in pausa la lista compare e si spunta; cambiare stanza cambia sfondo e mix; `storage` bloccato mostra l'avviso.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** implementa; in zen un bottone per mostrare di nuovo tutto; transizioni spente con `prefers-reduced-motion`. Per l'aspetto usa la skill frontend-design.
- [ ] **Step 4:** PASS; commit `Parcheggio, zen e stanza completa`.

### Task 8: Privacy, verifica, pubblicazione

**Files:** Create: `src/pages/Legal.tsx`, `vercel.json` (riscrittura verso `index.html`); Modify: `README.md`

- [ ] **Step 1:** pagina privacy, note legali e crediti, su `/legal`. Dati dell'operatore: chiedili a Marco, o con il suo ok riprendili da `Agendo/src/legal/operator.ts`. Senza, solo anteprima.
- [ ] **Step 2:** `npm test && npm run build && npm run lint`, tutto PASS.
- [ ] **Step 3:** prova con Playwright a 1440×900 e 390×844: giro completo (stanza, goal, pausa, ricarica); controlla le schermate.
- [ ] **Step 4:** pubblica un'anteprima su Vercel (progetto `focus-room`, collegato al repository GitHub); produzione solo dopo l'ok di Marco.
