import { useEffect, useRef, useState, type RefObject } from 'react'
import { THEMES, type SlicedDeck, type Theme } from '../types/deck'
import { AnonymousToggle, PosterCardFront, type AnonymousControl } from './PosterCardFace'

const chapters = ['年度名片', '年度足迹', '代码时刻', '主力仓库', '常用语言', '年度收官']
const themes: Theme[] = ['gilded', 'obsidian', 'emerald', 'sapphire']

interface PosterProps {
  deck: SlicedDeck
  theme: Theme
  anonymous: boolean
  posterRef: RefObject<HTMLElement | null>
}

// Shared capture surface: keep all gallery chrome and scaling outside this node.
export function LongPoster({ deck, theme, anonymous, posterRef }: PosterProps) {
  return (
    <article className={`lc-long-poster theme-${theme}`} ref={posterRef}>
      {deck.cards.map(card => (
        <PosterCardFront key={card.id} deck={deck} card={card} theme={theme} anonymous={anonymous} />
      ))}
    </article>
  )
}

interface GalleryProps extends PosterProps, AnonymousControl {
  onThemeChange: (theme: Theme) => void
  onSave: () => void
  exporting: boolean
}

function reveal(element?: Element | null) {
  if (!element) return
  const rect = element.getBoundingClientRect()
  window.scrollTo({
    top: window.scrollY + rect.top + (rect.height - window.innerHeight) / 2,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}

export function PosterLongView({ onToggleAnonymous, onThemeChange, onSave, exporting, ...poster }: GalleryProps) {
  const { posterRef, anonymous, theme } = poster
  const [current, setCurrent] = useState(0)
  const [hint, setHint] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const dock = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const article = posterRef.current
    if (!article) return
    const cards = Array.from(article.children)
    let frame = 0
    function update() {
      frame = 0
      const index = cards.findIndex(card => card.getBoundingClientRect().bottom > window.innerHeight / 2)
      setCurrent(index < 0 ? cards.length - 1 : index)
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
      window.clearTimeout(timer.current)
    }
  }, [posterRef])

  function footer() {
    return posterRef.current?.querySelector('.mag-card-foot-archive')
  }

  function toggle() {
    onToggleAnonymous()
    window.clearTimeout(timer.current)
    const rect = footer()?.getBoundingClientRect()
    const bottom = dock.current?.getBoundingClientRect().top ?? window.innerHeight
    const show = !!rect && (rect.top < 0 || rect.bottom > bottom)
    setHint(show)
    if (show) timer.current = window.setTimeout(() => setHint(false), 3200)
  }

  return (
    <>
      <nav className="gallery-chapters" aria-label="长图章节">
        {chapters.map((title, index) => (
          <button type="button" key={title} aria-current={current === index ? 'location' : undefined}
            onClick={() => reveal(posterRef.current?.children[index])}>
            0{index + 1} {title}
          </button>
        ))}
      </nav>
      <div className="poster-gallery-frame">
        <div className="gallery-paper"><LongPoster {...poster} /></div>
      </div>
      <div className="gallery-dock" ref={dock}>
        <div className="gallery-hint" role="status" aria-hidden={!hint}>
          {anonymous ? '已开启匿名，长图底部用户名已隐藏' : '已关闭匿名，长图底部用户名已恢复'}
          <button type="button" disabled={!hint} onClick={() => {
            setHint(false)
            // Let the focused hint button blur before starting smooth scrolling.
            requestAnimationFrame(() => reveal(footer()))
          }}>查看底部效果</button>
        </div>
        <div className="gallery-themes" role="group" aria-label="长图主题">
          {themes.map(key => (
            <button type="button" key={key} title={THEMES[key].label} aria-label={THEMES[key].label}
              data-theme={key} aria-pressed={theme === key} disabled={exporting} onClick={() => onThemeChange(key)} />
          ))}
        </div>
        <i aria-hidden="true" />
        <AnonymousToggle anonymous={anonymous} onToggleAnonymous={toggle} />
        <i aria-hidden="true" />
        <button type="button" className="gallery-save" disabled={exporting} onClick={onSave}>
          <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 2v11m-4-4 4 4 4-4M3 13v4h14v-4" />
          </svg>
          <span>{exporting ? '生成中…' : <>保存<span>高清</span>长图</>}</span>
        </button>
      </div>
    </>
  )
}
