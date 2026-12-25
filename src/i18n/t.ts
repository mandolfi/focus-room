import { en } from './en'
import { it } from './it'

export type Lang = 'it' | 'en'
export type MessageKey = keyof typeof it

export const detectLang = (nav: string): Lang => (nav.toLowerCase().startsWith('it') ? 'it' : 'en')
export const t = (lang: Lang, key: MessageKey): string => (lang === 'it' ? it : en)[key]
