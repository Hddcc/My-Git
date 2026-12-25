import { useEffect, useRef, type RefObject } from 'react'
import { THEMES, type SlicedDeck, type Theme } from '../types/deck'
import { PosterCardFront } from './PosterCardFace'

interface PosterLongViewProps {
  deck: SlicedDeck
  theme: Theme
  posterRef?: RefObject<HTMLElement | null>
}

export function PosterLongView({ deck, theme, posterRef }: PosterLongViewProps) {
  const localRef = useRef<HTMLElement>(null)
  const ref = posterRef ?? localRef
  useEffect(() => {
    const poster = ref.current
    if (!poster || poster.closest('.offscreen-capture')) return

    // Keep live text accessible while displaying the exact 2× raster on screen.
    let active = true
    async function preview(element: HTMLElement) {
      const { exportPoster } = await import('../exportPoster')
      if (!active) return
      const png = await exportPoster(element, THEMES[theme].background)
      if (active) element.style.setProperty('--poster-preview', `url("${png}")`)
    }
    preview(poster).catch(() => { /* The live cards remain visible if capture fails. */ })
    return () => {
      active = false
      poster.style.removeProperty('--poster-preview')
    }
  }, [deck, theme, ref])

  return (
    <article className={`lc-long-poster theme-${theme}`} ref={ref}>
      {deck.cards.map(card => (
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
