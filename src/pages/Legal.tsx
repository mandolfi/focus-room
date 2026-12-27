import credits from '../../CREDITS.md?raw'
import { load } from '../domain/storage'
import { detectLang, t, type Lang } from '../i18n/t'

const PRIVACY = {
  it: [
    'Focus Room non ha account, non usa cookie per i tuoi dati e non ha statistiche di tracciamento.',
    'Stanza, impostazioni, timer, pensieri parcheggiati e i link di YouTube e radio che usi restano nel tuo browser (localStorage). Per cancellarli, cancella i dati del sito.',
    'YouTube è un servizio di Google. Il player (da youtube-nocookie.com) viene caricato solo quando premi «Carica»: da quel momento il tuo browser si collega a Google, che riceve dati come il tuo indirizzo IP e può usare cookie o memoria del browser, soprattutto se avvii il video. La modalità youtube-nocookie li riduce, non li elimina.',
    'Quando apri la radio, il tuo browser chiede l’elenco delle stazioni del paese scelto a radio-browser.info, che riceve il tuo indirizzo IP. Il paese si deduce dal fuso orario del computer.',
    'Nel convertitore, se scegli le valute, il browser chiede il cambio ad api.frankfurter.dev, che riceve il tuo indirizzo IP e le due sigle.',
    'La radio si collega, solo quando premi «Suona», direttamente alla stazione o all’indirizzo che hai scelto: chi gestisce quel server riceve il tuo indirizzo IP e gli altri dati tecnici della richiesta, secondo le proprie regole.',
    'Il sito è ospitato da Vercel, che riceve i dati tecnici di ogni richiesta (per esempio l’indirizzo IP).',
  ],
  en: [
    'Focus Room has no accounts, uses no cookies for your data and runs no tracking analytics.',
    'Room, settings, timer, parked thoughts and the YouTube and radio links you use stay in your browser (localStorage). Clear the site data to delete them.',
    'YouTube is a Google service. The player (from youtube-nocookie.com) is loaded only when you press “Load”: from then on your browser connects to Google, which receives data such as your IP address and may use cookies or browser storage, especially if you play the video. The youtube-nocookie mode reduces this, it does not remove it.',
    'When you open the radio, your browser asks radio-browser.info for the stations of the chosen country, and that service receives your IP address. The country is guessed from your computer’s time zone.',
    'In the converter, if you pick currencies, the browser asks api.frankfurter.dev for the rate; it receives your IP address and the two currency codes.',
    'The radio connects, only when you press “Play”, straight to the station or address you chose: whoever runs that server receives your IP address and the other technical data of the request, under their own rules.',
    'The site is hosted by Vercel, which receives the technical data of each request (such as your IP address).',
  ],
}

const OWNER = 'Marco Andolfi'
const EMAIL = 'andolfi.marco@gmail.com'
const CONTROLLER = {
  it: 'Responsabile del trattamento dei dati:',
  en: 'Controller of your personal data:',
}
const RIGHTS = {
  it: 'Scrivi a questo indirizzo per domande sulla privacy o per esercitare i tuoi diritti (accesso, rettifica, cancellazione, opposizione). Puoi anche presentare reclamo all’autorità per la protezione dei dati.',
  en: 'Write to this address with privacy questions or to exercise your rights (access, correction, deletion, objection). You may also lodge a complaint with your data protection authority.',
}

const GOOGLE = { it: 'Informativa sulla privacy di Google', en: 'Google Privacy Policy' }

export function Legal() {
  const lang = load('lang', detectLang(navigator.language), (v): v is Lang => v === 'it' || v === 'en')
  return (
    <main className="legal">
      <a href="/">{t(lang, 'back')}</a>
      <h1>{t(lang, 'legal')}</h1>
      <p>{CONTROLLER[lang]} {OWNER}, <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      <p>{RIGHTS[lang]}</p>
      {PRIVACY[lang].map((p) => <p key={p}>{p}</p>)}
      <p><a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">{GOOGLE[lang]}</a></p>
      <pre>{credits}</pre>
    </main>
  )
}
