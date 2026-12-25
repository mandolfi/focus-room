import type { Lang } from '../i18n/t'

type Text = Record<Lang, string>
export interface Technique {
  id: 'calm' | 'box' | 'relax' | 'body' | 'senses' | 'kind'
  name: Text
  hint: Text
  /** Secondi di: inspira, trattieni, espira, pausa. */
  breath: [number, number, number, number]
  /** Un percorso va letto in ordine, distribuito sulla durata; le altre frasi girano e si alternano al mantra. */
  path: boolean
  messages: Record<Lang, string[]>
}

export const MANTRAS: Record<Lang, string[]> = {
  it: [
    'Sono qui, adesso',
    'Una cosa alla volta',
    'Con calma e con cura',
    'Quello che faccio oggi è abbastanza',
    'Posso andare piano e arrivare lo stesso',
    'Inspiro spazio, espiro quello che non mi serve',
    'Non devo risolvere tutto ora: mi basta il prossimo passo',
    'Lascio andare ciò che non posso controllare e mi prendo cura di ciò che posso',
    'Mi parlo come parlerei a una persona a cui voglio bene, con pazienza e senza fretta',
    'Sono più grande dei miei pensieri: li guardo passare come nuvole e resto dove sono',
  ],
  en: [
    'I am here, now',
    'One thing at a time',
    'Calmly and with care',
    'What I do today is enough',
    'I can go slowly and still arrive',
    'I breathe in space, I breathe out what I do not need',
    'I do not have to solve everything now: the next step is enough',
    'I let go of what I cannot control and take care of what I can',
    'I talk to myself as I would to someone I love, with patience and no hurry',
    'I am larger than my thoughts: I watch them pass like clouds and stay where I am',
  ],
}

export const TECHNIQUES: Technique[] = [
  {
    id: 'calm', breath: [4, 0, 6, 0], path: false,
    name: { it: 'Respiro calmo', en: 'Calm breathing' },
    hint: { it: 'Inspira 4, espira 6', en: 'In 4, out 6' },
    messages: {
      it: ['Siediti comodo e lascia andare le spalle.', 'Nota il pensiero che arriva, poi lascialo passare.', 'Torna al respiro, senza fretta.', 'Sei esattamente dove devi essere.', 'Ammorbidisci la fronte e la mascella.', 'Non c’è niente da inseguire in questo momento.', 'Ogni espirazione porta via un po’ di peso.', 'Hai già fatto molto. Ora puoi respirare.', 'La calma non va cercata: lasciale spazio.', 'Pensa alla cosa che vuoi fare adesso.'],
      en: ['Sit comfortably and drop your shoulders.', 'Notice the thought that comes, then let it pass.', 'Come back to the breath, no hurry.', 'You are exactly where you need to be.', 'Soften your forehead and jaw.', 'There is nothing to chase right now.', 'Each breath out takes some weight away.', 'You have done a lot already. Now you can breathe.', 'You need not look for calm: make room for it.', 'Picture the one thing you will do now.'],
    },
  },
  {
    id: 'box', breath: [4, 4, 4, 4], path: false,
    name: { it: 'Respiro quadrato', en: 'Box breathing' },
    hint: { it: '4 secondi per lato, per ritrovare lucidità', en: '4 seconds a side, to clear your head' },
    messages: {
      it: ['Disegna un quadrato con il respiro, un lato alla volta.', 'Fermo e morbido: trattieni senza stringere.', 'La mente si riordina quando il ritmo è regolare.', 'Sei capace di stare nella pausa.', 'Un lato, poi il prossimo. Come il lavoro.', 'Spalle basse, pancia libera.', 'Chiarezza che arriva, rumore che si allontana.', 'Puoi affrontare quello che viene, un passo alla volta.'],
      en: ['Draw a square with your breath, one side at a time.', 'Still and soft: hold without clenching.', 'The mind tidies itself when the rhythm is steady.', 'You are able to rest in the pause.', 'One side, then the next. Like your work.', 'Shoulders low, belly free.', 'Clarity arrives, noise drifts away.', 'You can meet what comes, one step at a time.'],
    },
  },
  {
    id: 'relax', breath: [4, 7, 8, 0], path: false,
    name: { it: 'Rilassamento 4-7-8', en: '4-7-8 relaxation' },
    hint: { it: 'Per sciogliere la tensione. Se gira la testa, respira normale', en: 'To release tension. If dizzy, breathe normally' },
    messages: {
      it: ['L’espirazione lunga dice al corpo che può riposare.', 'Lascia che la sedia ti sostenga del tutto.', 'Nessuna urgenza può entrare in questo respiro.', 'Le mani si fanno pesanti e tiepide.', 'Va bene non essere produttivi per un momento.', 'La tensione scende, dalle spalle fino ai piedi.', 'Ti stai prendendo cura di te.', 'Tutto può aspettare ancora un respiro.'],
      en: ['A long breath out tells your body it may rest.', 'Let the chair hold you completely.', 'No urgency fits inside this breath.', 'Your hands grow heavy and warm.', 'It is fine not to be productive for a moment.', 'Tension sinks from your shoulders to your feet.', 'You are taking care of yourself.', 'Everything can wait one more breath.'],
    },
  },
  {
    id: 'body', breath: [4, 0, 6, 0], path: true,
    name: { it: 'Viaggio nel corpo', en: 'Body scan' },
    hint: { it: 'Dai piedi alla testa', en: 'From feet to head' },
    messages: {
      it: ['Chiudi gli occhi se vuoi, e senti il peso del corpo.', 'Porta l’attenzione ai piedi: appoggiati, fermi.', 'Sali alle gambe. Lasciale pesanti.', 'Ora il bacino e la schiena: nessuno sforzo.', 'La pancia si alza e si abbassa da sola.', 'Il petto si apre a ogni inspirazione.', 'Spalle, braccia, mani: sciogli le dita.', 'Collo e mascella: lascia spazio tra i denti.', 'Occhi e fronte si distendono.', 'Senti il corpo intero, tutto insieme, in pace.', 'Muovi piano le dita e torna qui, più leggero.'],
      en: ['Close your eyes if you like, and feel your weight.', 'Bring attention to your feet: resting, still.', 'Move up to your legs. Let them be heavy.', 'Now hips and back: no effort at all.', 'Your belly rises and falls by itself.', 'Your chest opens with each breath in.', 'Shoulders, arms, hands: loosen your fingers.', 'Neck and jaw: leave space between your teeth.', 'Eyes and forehead smooth out.', 'Feel your whole body at once, at peace.', 'Move your fingers gently and come back, lighter.'],
    },
  },
  {
    id: 'senses', breath: [4, 0, 6, 0], path: true,
    name: { it: '5-4-3-2-1 dei sensi', en: '5-4-3-2-1 senses' },
    hint: { it: 'Per tornare al presente quando la testa corre', en: 'To come back when your mind races' },
    messages: {
      it: ['Guardati intorno, senza fretta.', 'Nota cinque cose che vedi.', 'Scegline una e osservane i colori.', 'Ora quattro cose che puoi toccare.', 'Senti la loro temperatura, la loro superficie.', 'Ascolta: tre suoni, vicini o lontani.', 'Due profumi, anche appena accennati.', 'Un sapore, o semplicemente la bocca che riposa.', 'Sei qui. Il resto può aspettare.'],
      en: ['Look around, with no hurry.', 'Notice five things you can see.', 'Pick one and take in its colours.', 'Now four things you can touch.', 'Feel their temperature, their surface.', 'Listen: three sounds, near or far.', 'Two smells, however faint.', 'One taste, or simply your mouth at rest.', 'You are here. The rest can wait.'],
    },
  },
  {
    id: 'kind', breath: [4, 0, 6, 0], path: true,
    name: { it: 'Gentilezza', en: 'Loving kindness' },
    hint: { it: 'Auguri buoni, a te e agli altri', en: 'Good wishes, to you and others' },
    messages: {
      it: ['Appoggia l’attenzione sul cuore e respira lì.', 'Che io possa stare bene.', 'Che io possa essere paziente con me.', 'Pensa a una persona cara e al suo sorriso.', 'Che tu possa stare bene.', 'Che tu possa essere in pace.', 'Ora qualcuno che incontri appena: anche lui ha le sue fatiche.', 'Se te la senti, pensa a chi ti pesa: che possa trovare calma.', 'Che tutti possiamo vivere con leggerezza.', 'Porta con te un po’ di questa gentilezza.'],
      en: ['Rest your attention on your heart and breathe there.', 'May I be well.', 'May I be patient with myself.', 'Think of someone dear, and their smile.', 'May you be well.', 'May you be at peace.', 'Now someone you barely know: they carry burdens too.', 'If you can, think of someone difficult: may they find calm.', 'May we all live lightly.', 'Take some of this kindness with you.'],
    },
  },
]

const PHASES = ['inhale', 'hold', 'exhale', 'rest'] as const

/** In che punto del ciclo di respiro siamo dopo `elapsed` secondi. */
export function breathAt([a, b, c, d]: Technique['breath'], elapsed: number) {
  const seconds = [a, b, c, d]
  let left = elapsed % (a + b + c + d)
  let i = 0
  while (left >= seconds[i]) left -= seconds[i++]
  return { phase: PHASES[i], seconds: seconds[i] }
}
