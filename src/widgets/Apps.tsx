import { APPS, APPS_PAGE } from '../domain/apps'
import { t, type Lang } from '../i18n/t'

export function Apps({ lang }: { lang: Lang }) {
  return (
    <div className="apps">
      {APPS.map(([icon, name, url]) => (
        <a key={url} href={url} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">{icon}</span> {name}</a>
      ))}
      <a className="all" href={APPS_PAGE} target="_blank" rel="noopener noreferrer">{t(lang, 'allApps')}</a>
    </div>
  )
}
