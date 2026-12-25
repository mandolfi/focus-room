import credits from '../../CREDITS.md?raw'
import { load } from '../domain/storage'
import { detectLang, t, type Lang } from '../i18n/t'

const PRIVACY = {
  it: [
    'Focus Room non ha account, non usa cookie per i tuoi dati e non ha statistiche di tracciamento.',
    'Stanza, impostazioni, timer e pensieri parcheggiati restano nel tuo browser (localStorage). Per cancellarli, cancella i dati del sito.',
    'Il sito è ospitato da Vercel, che riceve i dati tecnici di ogni richiesta (per esempio l’indirizzo IP).',
  ],
  en: [
    'Focus Room has no accounts, uses no cookies for your data and runs no tracking analytics.',
    'Room, settings, timer and parked thoughts stay in your browser (localStorage). Clear the site data to delete them.',
    'The site is hosted by Vercel, which receives the technical data of each request (such as your IP address).',
  ],
}

export function Legal() {
  const lang = load('lang', detectLang(navigator.language), (v): v is Lang => v === 'it' || v === 'en')
  return (
    <main className="legal">
      <a href="/">{t(lang, 'back')}</a>
      <h1>{t(lang, 'legal')}</h1>
      {PRIVACY[lang].map((p) => <p key={p}>{p}</p>)}
      <pre>{credits}</pre>
    </main>
  )
}
