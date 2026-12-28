import { createContext, useContext } from 'react'
import type { Language } from '../types'
import { contentEl } from './content.el'
import { contentEn } from './content.en'
import { uiEl } from './ui.el'
import { uiEn } from './ui.en'

export type Dictionary = typeof uiEn & typeof contentEn

export interface Translation {
  lang: Language
  t: Dictionary
}

export const TRANSLATIONS: Record<Language, Translation> = {
  en: { lang: 'en', t: { ...uiEn, ...contentEn } },
  el: { lang: 'el', t: { ...uiEl, ...contentEl } },
}

export const LANGUAGES = Object.keys(TRANSLATIONS) as Language[]

export const TranslationContext = createContext<Translation>(TRANSLATIONS.en)

/** The texts of the current language as `t`, and the language itself as `lang`. */
export const useTranslation = () => useContext(TranslationContext)
