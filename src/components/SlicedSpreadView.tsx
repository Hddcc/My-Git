import { useState } from 'react'
import type { SlicedDeck, Theme } from '../types/deck'
import { chuckSound } from '../utils/soundEngine'
import { AnonymousToggle, type AnonymousControl, PosterCardBack, PosterCardFront } from './PosterCardFace'

interface SlicedSpreadViewProps extends AnonymousControl {
  deck: SlicedDeck
  onFocusInChuck: (index: number) => void
  onSaveLongPoster: () => void
  exporting: boolean
  theme: Theme
}

export function SlicedSpreadView({
  deck,
  onFocusInChuck,
  anonymous,
  onToggleAnonymous,
  onSaveLongPoster,
  exporting,
  theme,
}: SlicedSpreadViewProps) {
  const [flippedIds, setFlippedIds] = useState<Set<string>>(() => new Set())

  const toggleFlip = (id: string) => {
    chuckSound.playCardFlip()
    setFlippedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="spread-stage">
      <div className="spread-header">
        <h2>
          @{deck.report.user.login} 的 {deck.report.year} 年度卡片
        </h2>
        <p>{deck.periodLabel}的公开代码记录 · 共 6 张卡片，可翻转查看或保存长图。</p>
        <div className="spread-top-actions">
          <AnonymousToggle anonymous={anonymous} onToggleAnonymous={onToggleAnonymous} />
          <button
            type="button"
            className="holo-spin-deal-btn"
            onClick={onSaveLongPoster}
            disabled={exporting}
          >
            {exporting ? '正在生成长图…' : '保存完整长图'}
          </button>
        </div>
      </div>

      <div className="spread-grid">
        {deck.cards.map((card, i) => {
          const isFlipped = flippedIds.has(card.id)
          return (
            <div
              className="spread-cell"
              key={card.id}
              style={{ '--stagger': `${i * 55}ms` } as React.CSSProperties}
            >
              <div className="spread-cell-bar">
                <span className="spread-cell-tag">
                  {card.slotLabel} · {card.title}
                </span>
                <div className="spread-cell-btns">
                  <button type="button" onClick={() => toggleFlip(card.id)}>
                    {isFlipped ? '看正面' : '看背面'}
                  </button>
                  <button type="button" onClick={() => onFocusInChuck(card.index)}>
                    单卡浏览
                  </button>
                </div>
              </div>

              <div className={`holo-flip-body spread-flip ${isFlipped ? 'is-flipped' : ''}`}>
                <div className="holo-face holo-face-front">
                  <div className="holo-metallic-rim" />
                  <PosterCardFront anonymous={anonymous} deck={deck} card={card} theme={theme} standalone />
                  <div className="holo-iridescent-foil is-auto" />
                </div>
                <div className="holo-face holo-face-back">
                  <div className="holo-metallic-rim" />
                  <PosterCardBack anonymous={anonymous} deck={deck} card={card} />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
