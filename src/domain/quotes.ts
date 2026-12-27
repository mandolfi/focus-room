import { MANTRAS } from './meditations'
import type { Lang } from '../i18n/t'

const MORE: Record<Lang, string[]> = {
  it: ['Oggi scelgo di essere gentile con me', 'Ogni piccolo passo conta', 'Ho già superato giorni difficili: ce la faccio', 'Merito le cose buone che costruisco', 'La costanza vale più della fretta', 'Comincio, e il resto si chiarisce', 'Fatto è meglio che perfetto', 'Ho tempo per ciò che conta', 'Posso imparare quello che ancora non so', 'Oggi porto luce in quello che faccio', 'La mia energia va dove metto attenzione', 'Sono fiero di come ci sto provando', 'Un errore è solo un’informazione in più', 'Posso chiedere aiuto e restare forte', 'Respiro, sorrido, riparto', 'Il meglio di oggi può ancora arrivare'],
  en: ['Today I choose to be kind to myself', 'Every small step counts', 'I have got through hard days before: I can do this', 'I deserve the good things I build', 'Consistency beats hurry', 'I start, and the rest becomes clear', 'Done is better than perfect', 'I have time for what matters', 'I can learn what I do not know yet', 'Today I bring light to what I do', 'My energy flows where my attention goes', 'I am proud of how I am trying', 'A mistake is just more information', 'I can ask for help and stay strong', 'I breathe, I smile, I begin again', 'The best of today may still be coming'],
}

export const quotes = (lang: Lang) => [...MANTRAS[lang], ...MORE[lang]]

/** Uno al giorno, in ordine; `skip` sono le richieste di «un altro». */
export function quoteFor(lang: Lang, day: string, skip = 0) {
  const list = quotes(lang)
  return list[(Math.round(Date.parse(day) / 86_400_000) + skip) % list.length]
}
