import { CHANNELS, type Mix } from '../domain/audio'
import type { MixerState } from '../hooks/useMixer'
import { t, type Lang } from '../i18n/t'

export function Mixer({ lang, mix, mixer }: { lang: Lang; mix: Mix; mixer: MixerState }) {
  return (
    <div className="mixer">
      <button type="button" className="primary" onClick={mixer.playing ? mixer.stop : mixer.play}>
        {t(lang, mixer.playing ? 'stop' : 'play')}
      </button>
      {CHANNELS.map((id) => (
        <div key={id} className="channel">
          <label htmlFor={`vol-${id}`}>{t(lang, id)}</label>
          <input id={`vol-${id}`} type="range" min={0} max={1} step={0.05} value={mix[id] ?? 0}
            onChange={(e) => mixer.setVolume(id, Number(e.target.value))} />
          {mixer.failed.includes(id) && <small>{t(lang, 'failed')}</small>}
        </div>
      ))}
    </div>
  )
}
