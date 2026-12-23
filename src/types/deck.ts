import type { Report } from '../collect'
import type { narrative } from '../narrative'

export type NarrativeStory = ReturnType<typeof narrative>

export const THEMES = {
  obsidian: {
    label: '曜石流金',
    background: '#0B0E17',
    accent: '#F5C469',
    ink: '#F8FAFC',
  },
  emerald: {
    label: '极光松绿',
    background: '#071312',
    accent: '#34D399',
    ink: '#ECFDF5',
  },
  sapphire: {
    label: '深空星蓝',
    background: '#0A1329',
    accent: '#38BDF8',
    ink: '#F0F9FF',
  },
  gilded: {
    label: '暖白鎏金',
    background: '#F7F4EC',
    accent: '#D97706',
    ink: '#18181B',
  },
} as const

export type Theme = keyof typeof THEMES

export type ViewMode = 'carousel' | 'spread' | 'poster'

export type CarouselPhase =
  | 'splitting'
  | 'spinning'
  | 'dealing'
  | 'ready'

export type CardKind =
  | 'cover'
  | 'score'
  | 'rhythm'
  | 'repos'
  | 'stack'
  | 'archive'

export interface DimensionBar {
  key: string
  label: string
  score: number
  ratio: number
}

export interface CardSlice {
  id: CardKind
  index: number
  total: number
  slotLabel: string
  chapter: string
  accentHex: string
  title: string
  subtitle: string
  metricPreview: string
}

export interface SlicedDeck {
  report: Report
  story: NarrativeStory
  periodLabel: string
  deckKey: string
  cards: CardSlice[]
  dimensions: DimensionBar[]
  hourPeak: number
}
