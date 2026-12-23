import type { RefObject } from 'react'
import type { SlicedDeck } from '../types/deck'
import { PosterCardFront } from './PosterCardFace'

interface PosterLongViewProps {
  deck: SlicedDeck
  posterRef?: RefObject<HTMLElement | null>
}

export function PosterLongView({ deck, posterRef }: PosterLongViewProps) {
  const visibleCards = deck.cards.filter(
    card => card.id !== 'repos' || deck.story.repos.length > 0
  )

  return (
    <article className="lc-long-poster" ref={posterRef}>
      {visibleCards.map(card => (
        <PosterCardFront
          key={card.id}
          deck={deck}
          card={card}
          standalone={false}
        />
      ))}
    </article>
  )
}
