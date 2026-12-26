import { useRef, useState } from 'react'
import { THEMES, type SlicedDeck, type Theme } from '../types/deck'
import { isEmbeddedBrowser } from '../utils/exportEnvironment'
import { downloadFile } from '../utils/reportExport'
import { zipStore, type ZipEntry } from '../utils/zipStore'
import { chuckSound } from '../utils/soundEngine'
import { AnonymousToggle, type AnonymousControl, PosterCardBack, PosterCardFront } from './PosterCardFace'

interface SlicedSpreadViewProps extends AnonymousControl {
  deck: SlicedDeck
  onExportingChange: (busy: boolean) => void
  onSaveSuccess: () => void
  theme: Theme
}

export function SlicedSpreadView({
  deck,
  anonymous,
  onToggleAnonymous,
  onExportingChange,
  onSaveSuccess,
  theme,
}: SlicedSpreadViewProps) {
  const [flippedIds, setFlippedIds] = useState<Set<string>>(() => new Set())

  const capture = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')

  async function saveCards() {
    if (progress || !capture.current) return
    if (isEmbeddedBrowser() || !('download' in document.createElement('a'))) {
      setError('请点右上角在系统浏览器打开并下载 ZIP，或切到单卡旋转，逐张长按保存。')
      return
    }
    const nodes = capture.current.querySelectorAll<HTMLElement>('.flat-card-export')
    setError('')
    onExportingChange(true)
    try {
      const files: ZipEntry[] = []
      const renderer = import('../exportPoster')
      for (const [index, card] of deck.cards.entries()) {
        setProgress(`导出中 ${index + 1}/${deck.cards.length}…`)
        const { renderPosterToPngBytes } = await renderer
        files.push(await renderPosterToPngBytes(
          nodes[index], THEMES[theme].background, `${card.slotLabel}-${card.title}.png`,
        ))
      }
      setProgress('打包中…')
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
      const { user, year } = deck.report
      const owner = anonymous ? '' : `${user.login}-`
      downloadFile(`github-wrapped-${owner}${year}-cards.zip`, zipStore(files))
      onSaveSuccess()
    } catch {
      setError('卡片导出失败，请重试。')
    } finally {
      setProgress('')
      onExportingChange(false)
    }
  }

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
        <p>{deck.periodLabel}的公开代码记录 · 共 6 张卡片，可翻转查看或一键保存全部卡片。</p>
        <fieldset className="spread-top-actions" disabled={!!progress}>
          <AnonymousToggle anonymous={anonymous} onToggleAnonymous={onToggleAnonymous} />
          <button
            type="button"
            className="holo-spin-deal-btn"
            onClick={saveCards}
            aria-live="polite"
          >
            {progress || '保存所有卡片'}
          </button>
        </fieldset>
        {error && <p role="alert">{error}</p>}
      </div>

      <div className="offscreen-capture" aria-hidden="true" ref={capture}>
        {deck.cards.map(card => (
          <div key={card.id} className={`flat-card-export theme-${theme}`}>
            <PosterCardFront anonymous={anonymous} deck={deck} card={card} theme={theme} standalone />
          </div>
        ))}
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
                    翻页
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
