import type { ControlId } from '../types'

/** Annex A of ISO/IEC 27001:2022 has 93 controls in four themes. Names are in `src/i18n`. */
export type Theme = 'organisational' | 'people' | 'physical' | 'technological'

const THEME_SIZES: Record<Theme, [chapter: number, controls: number]> = {
  organisational: [5, 37],
  people: [6, 8],
  physical: [7, 14],
  technological: [8, 34],
}

export const THEMES = Object.keys(THEME_SIZES) as Theme[]

export function controlsIn(theme: Theme): ControlId[] {
  const [chapter, count] = THEME_SIZES[theme]
  return Array.from({ length: count }, (_, index) => `A.${chapter}.${index + 1}` as ControlId)
}

export const CONTROLS: ControlId[] = THEMES.flatMap(controlsIn)

export function themeOf(control: ControlId): Theme {
  const chapter = Number(control.split('.')[1])
  return THEMES.find((theme) => THEME_SIZES[theme][0] === chapter)!
}
