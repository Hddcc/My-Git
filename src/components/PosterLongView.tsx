import type { RefObject } from 'react'
import type { SlicedDeck, Theme } from '../types/deck'
import { PosterCardFront } from './PosterCardFace'

interface PosterLongViewProps {
  deck: SlicedDeck
  theme: Theme
  posterRef?: RefObject<HTMLElement | null>
}

export function PosterLongView({ deck, theme, posterRef }: PosterLongViewProps) {
  const visibleCards = theme === 'gilded'
    ? deck.cards
    : deck.cards.filter(card => card.id !== 'repos' || deck.story.repos.length > 0)

  return (
    <article className={`lc-long-poster theme-${theme}`} ref={posterRef}>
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
