import { useEffect, useRef, type RefObject } from 'react'
import type { SlicedDeck, Theme } from '../types/deck'
import { PosterCardFront } from './PosterCardFace'

interface PosterLongViewProps {
  deck: SlicedDeck
  theme: Theme
  posterRef?: RefObject<HTMLElement | null>
}

export function PosterLongView({ deck, theme, posterRef }: PosterLongViewProps) {
  const obsidianTheme = theme === 'obsidian'
  const emeraldTheme = theme === 'emerald'
  const sapphireTheme = theme === 'sapphire'
  const visibleCards = theme === 'gilded' || obsidianTheme || emeraldTheme || sapphireTheme
    ? deck.cards
    : deck.cards.filter(card => card.id !== 'repos' || deck.story.repos.length > 0)

  const localRef = useRef<HTMLElement>(null)
  const ref = posterRef ?? localRef
  useEffect(() => {
    const poster = ref.current
    if ((!emeraldTheme && !sapphireTheme) || !poster || poster.closest('.offscreen-capture')) return
    const previewProperty = sapphireTheme ? '--sapphire-preview' : '--emerald-preview'

    // Keep live text accessible while displaying the exact 2× raster on screen.
    let active = true
    async function preview(element: HTMLElement) {
      const { exportPoster } = await import('../exportPoster')
      if (!active) return
      const png = await exportPoster(element, sapphireTheme ? '#060B18' : '#071311')
      if (active) element.style.setProperty(previewProperty, `url("${png}")`)
    }
    preview(poster).catch(() => { /* The live cards remain visible if capture fails. */ })
    return () => {
      active = false
      poster.style.removeProperty(previewProperty)
    }
  }, [deck, emeraldTheme, sapphireTheme, ref])

  return (
    <article className={`lc-long-poster theme-${theme}`} ref={ref}>
      {visibleCards.map(card => (
        <PosterCardFront
          key={card.id}
          deck={deck}
          card={card}
          theme={theme}
          standalone={false}
        />
      ))}
    </article>
  )
}
