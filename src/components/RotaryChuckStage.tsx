import { useCallback, useEffect, useRef, useState } from 'react'
import type { CardSlice, CarouselPhase, SlicedDeck, Theme } from '../types/deck'
import { THEMES } from '../types/deck'
import { downloadFile } from '../utils/reportExport'
import { chuckSound } from '../utils/soundEngine'
import { AnonymousToggle, type AnonymousControl, PosterCardBack, PosterCardFront } from './PosterCardFace'

interface RotaryChuckStageProps extends AnonymousControl {
  deck: SlicedDeck
  theme: Theme
  initialSlot?: number | null
  onOpenSpread: () => void
  onSaveSuccess?: () => void
}

function isReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function normalizeSlotFromAngle(angle: number, total = 6): number {
  const raw = Math.round(-angle / 60)
  return ((raw % total) + total) % total
}

export function RotaryChuckStage({
  deck,
  theme,
  initialSlot = null,
  onOpenSpread,
  anonymous,
  onToggleAnonymous,
  onSaveSuccess,
}: RotaryChuckStageProps) {
  const startSlot =
    initialSlot !== null && initialSlot >= 0 && initialSlot < deck.cards.length
      ? initialSlot
      : 0

  const [phase, setPhase] = useState<CarouselPhase>(() =>
    isReducedMotion() ? 'ready' : initialSlot !== null ? 'spinning' : 'splitting'
  )
  const [ringAngle, setRingAngle] = useState(() =>
    isReducedMotion() ? -startSlot * 60 : 0
  )
  const [activeIndex, setActiveIndex] = useState(startSlot)
  const [dealtSet, setDealtSet] = useState<Set<number>>(() =>
    isReducedMotion() ? new Set([startSlot]) : new Set()
  )
  const [flipped, setFlipped] = useState(false)
  const [flashBurst, setFlashBurst] = useState(false)
  const [savingCard, setSavingCard] = useState(false)
  const [holo, setHolo] = useState({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 35,
    angle: 125,
    active: false,
  })

  const angleRef = useRef(isReducedMotion() ? -startSlot * 60 : 0)
  const animFrameRef = useRef<number>(0)
  const timersRef = useRef<number[]>([])
  const flatExportRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{
    dragging: boolean
    moved: boolean
    startX: number
    startAngle: number
    lastX: number
    lastTime: number
    velocity: number
    lastNotch: number
  }>({
    dragging: false,
    moved: false,
    startX: 0,
    startAngle: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    lastNotch: 0,
  })

  const clearTimers = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
      animFrameRef.current = 0
    }
    for (const id of timersRef.current) window.clearTimeout(id)
    timersRef.current = []
  }, [])

  const triggerDealFlash = useCallback(() => {
    setFlashBurst(true)
    const id = window.setTimeout(() => setFlashBurst(false), 760)
    timersRef.current.push(id)
  }, [])

  const spinCarouselAndDeal = useCallback(
    (targetIdx: number, extraRevolutions: number, durationMs: number) => {
      clearTimers()
      setFlipped(false)
      setHolo(h => ({ ...h, rx: 0, ry: 0, active: false }))
      setPhase('spinning')

      const startAngle = angleRef.current
      const desiredAngleBase = -targetIdx * 60

      let delta = (((desiredAngleBase - startAngle) % 360) + 540) % 360 - 180
      if (extraRevolutions > 0) {
        if (delta > 0) delta -= 360
        delta -= (extraRevolutions - (Math.abs(delta) > 30 ? 1 : 0)) * 360
      }

      const endAngle = startAngle + delta
      const startTime = performance.now()
      let lastNotch = Math.round(startAngle / 60)

      const step = (now: number) => {
        const elapsed = now - startTime
        const t = Math.min(1, elapsed / durationMs)
        const eased = 1 - Math.pow(1 - t, 3.8)
        const cur = startAngle + (endAngle - startAngle) * eased

        angleRef.current = cur
        setRingAngle(cur)

        const notch = Math.round(cur / 60)
        if (notch !== lastNotch) {
          lastNotch = notch
          chuckSound.playDetentTick(Math.max(0.2, 1 - t))
        }

        if (t < 1) {
          animFrameRef.current = requestAnimationFrame(step)
        } else {
          angleRef.current = endAngle
          setRingAngle(endAngle)
          setActiveIndex(targetIdx)
          setPhase('dealing')
          chuckSound.playCardDeal()
          triggerDealFlash()

          const doneId = window.setTimeout(() => {
            setDealtSet(prev => new Set(prev).add(targetIdx))
            setPhase('ready')
          }, 600)
          timersRef.current.push(doneId)
        }
      }

      animFrameRef.current = requestAnimationFrame(step)
    },
    [clearTimers, triggerDealFlash]
  )

  const scheduleEntrance = useCallback(() => {
    chuckSound.playSliceShear()
    const t = window.setTimeout(() => {
      spinCarouselAndDeal(0, 2, 1360)
    }, 340)
    timersRef.current.push(t)
  }, [spinCarouselAndDeal])

  useEffect(() => {
    if (isReducedMotion()) return clearTimers
    if (initialSlot !== null && initialSlot >= 0 && initialSlot < deck.cards.length) {
      const t = window.setTimeout(() => {
        spinCarouselAndDeal(initialSlot, 1, 820)
      }, 20)
      timersRef.current.push(t)
    } else {
      scheduleEntrance()
    }
    return clearTimers
  }, [
    clearTimers,
    deck.cards.length,
    initialSlot,
    scheduleEntrance,
    spinCarouselAndDeal,
  ])

  const handleStepNeighbor = useCallback(
    (dir: -1 | 1) => {
      if (phase === 'splitting' || phase === 'spinning') return
      const nextIdx = (activeIndex + dir + deck.cards.length) % deck.cards.length
      spinCarouselAndDeal(nextIdx, 0, 580)
    },
    [activeIndex, deck.cards.length, phase, spinCarouselAndDeal]
  )

  const handlePrimaryAdvance = useCallback(() => {
    if (phase === 'splitting' || phase === 'spinning') return
    if (activeIndex === deck.cards.length - 1) {
      onOpenSpread()
      return
    }
    spinCarouselAndDeal(activeIndex + 1, 0, 620)
  }, [activeIndex, deck.cards.length, onOpenSpread, phase, spinCarouselAndDeal])

  const handleSelectCard = useCallback(
    (idx: number) => {
      if (phase === 'splitting' || phase === 'spinning') return
      if (idx === activeIndex) return
      spinCarouselAndDeal(idx, 0, 600)
    },
    [activeIndex, phase, spinCarouselAndDeal]
  )

  const handleFlip = useCallback(() => {
    if (phase !== 'ready' && phase !== 'dealing') return
    chuckSound.playCardFlip()
    setFlipped(f => !f)
  }, [phase])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        handleStepNeighbor(1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        handleStepNeighbor(-1)
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault()
        handleFlip()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleFlip, handleStepNeighbor])

  const onStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase === 'splitting' || phase === 'spinning') return
    if ((e.target as HTMLElement).closest('button, a')) return
    dragRef.current = {
      dragging: true,
      moved: false,
      startX: e.clientX,
      startAngle: angleRef.current,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocity: 0,
      lastNotch: Math.round(angleRef.current / 60),
    }
  }

  const onStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.dragging) return
    const dx = e.clientX - dragRef.current.startX
    if (!dragRef.current.moved && Math.abs(dx) < 8) return
    if (!dragRef.current.moved) {
      dragRef.current.moved = true
      clearTimers()
      setFlipped(false)
      setPhase('spinning')
    }

    const nextAngle = dragRef.current.startAngle + dx * 0.42
    const now = performance.now()
    const dt = Math.max(8, now - dragRef.current.lastTime)
    dragRef.current.velocity = ((e.clientX - dragRef.current.lastX) * 0.42) / dt
    dragRef.current.lastX = e.clientX
    dragRef.current.lastTime = now

    angleRef.current = nextAngle
    setRingAngle(nextAngle)

    const notch = Math.round(nextAngle / 60)
    if (notch !== dragRef.current.lastNotch) {
      dragRef.current.lastNotch = notch
      chuckSound.playDetentTick(0.45)
    }
  }

  const onStagePointerUp = () => {
    if (!dragRef.current.dragging) return
    const wasMoved = dragRef.current.moved
    dragRef.current.dragging = false
    dragRef.current.moved = false
    if (!wasMoved) return

    const projected = angleRef.current + dragRef.current.velocity * 220
    const snappedNotch = Math.round(projected / 60)
    const targetAngle = snappedNotch * 60
    const targetIdx = normalizeSlotFromAngle(targetAngle, deck.cards.length)

    const startAngle = angleRef.current
    const startTime = performance.now()
    const dur = Math.min(620, Math.max(260, Math.abs(targetAngle - startAngle) * 3))

    const snap = (now: number) => {
      const t = Math.min(1, (now - startTime) / dur)
      const eased = 1 - Math.pow(1 - t, 3.2)
      const cur = startAngle + (targetAngle - startAngle) * eased
      angleRef.current = cur
      setRingAngle(cur)
      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(snap)
      } else {
        angleRef.current = targetAngle
        setRingAngle(targetAngle)
        setActiveIndex(targetIdx)
        setPhase('dealing')
        chuckSound.playCardDeal()
        triggerDealFlash()
        const id = window.setTimeout(() => {
          setDealtSet(prev => new Set(prev).add(targetIdx))
          setPhase('ready')
        }, 540)
        timersRef.current.push(id)
      }
    }
    animFrameRef.current = requestAnimationFrame(snap)
  }

  const onFrontCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (phase !== 'ready' || dragRef.current.dragging) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height))
    const rx = (0.5 - ny) * 14
    const ry = (nx - 0.5) * 17
    const angle = Math.round(110 + (nx - 0.5) * 70 + (ny - 0.5) * 40)
    setHolo({
      rx,
      ry,
      gx: Math.round(nx * 100),
      gy: Math.round(ny * 100),
      angle,
      active: true,
    })
  }

  const onFrontCardLeave = () => {
    setHolo(h => ({ ...h, rx: 0, ry: 0, active: false }))
  }

  const handleSaveSingleCard = async () => {
    if (!flatExportRef.current || savingCard) return
    setSavingCard(true)
    try {
      const { exportPoster } = await import('../exportPoster')
      const png = await exportPoster(flatExportRef.current, THEMES[theme].background)
      const card = deck.cards[activeIndex]
      downloadFile(
        `year-in-git-${deck.report.user.login}-${deck.report.year}-${card.slotLabel}.png`,
        png
      )
      onSaveSuccess?.()
    } finally {
      setSavingCard(false)
    }
  }

  const activeCard: CardSlice = deck.cards[activeIndex] ?? deck.cards[0]
  const isPresented = phase === 'dealing' || phase === 'ready'
  const isLastCard = activeIndex === deck.cards.length - 1

  return (
    <div
      className={`holo-carousel-shell phase-${phase}`}
      style={{ '--active-accent': activeCard.accentHex } as React.CSSProperties}
    >
      <div className="holo-ambient-aura" aria-hidden="true" />

      {/* 3D Rotating Holographic Card Ring */}
      <div
        className="holo-3d-viewport"
        onPointerDown={onStagePointerDown}
        onPointerMove={onStagePointerMove}
        onPointerUp={onStagePointerUp}
        onPointerCancel={onStagePointerUp}
      >
        {flashBurst && <div className="deal-shockwave-ring" aria-hidden="true" />}

        <div
          className="holo-3d-ring"
          style={{
            transform: `translateZ(calc(-1 * var(--ring-r) - ${
              isPresented ? '105px' : '25px'
            })) rotateX(${isPresented ? '-2deg' : '-6deg'}) rotateY(${ringAngle}deg)`,
          }}
        >
          {deck.cards.map((card, idx) => {
            const slotDeg = idx * 60
            const isHero = idx === activeIndex && isPresented
            const isUnlocked = dealtSet.has(idx)
            const zExpr =
              phase === 'splitting'
                ? '0px'
                : isHero
                  ? 'calc(var(--ring-r) + 105px)'
                  : 'var(--ring-r)'

            const innerFlipDeg = isHero
              ? flipped
                ? 180
                : 0
              : phase === 'spinning' || phase === 'splitting' || !isUnlocked
                ? 180
                : 0

            return (
              <div
                key={card.id}
                className={`ring-card-slot ${isHero ? 'is-hero-dealt' : 'is-orbiting'} ${
                  isHero && flashBurst ? 'is-bursting' : ''
                }`}
                style={{
                  transform: `rotateY(${slotDeg}deg) translateZ(${zExpr})`,
                }}
                onClick={() => {
                  if (!isHero) handleSelectCard(idx)
                }}
              >
                <div
                  className="holo-tilt-wrapper"
                  onMouseMove={isHero ? onFrontCardMove : undefined}
                  onMouseLeave={isHero ? onFrontCardLeave : undefined}
                  style={
                    isHero
                      ? ({
                          '--rx': `${holo.rx.toFixed(2)}deg`,
                          '--ry': `${holo.ry.toFixed(2)}deg`,
                          '--gx': `${holo.gx}%`,
                          '--gy': `${holo.gy}%`,
                          '--holo-angle': `${holo.angle}deg`,
                          '--holo-active': holo.active ? '1' : '0',
                        } as React.CSSProperties)
                      : undefined
                  }
                >
                  <div
                    className="holo-flip-body"
                    style={{ transform: `rotateY(${innerFlipDeg}deg)` }}
                  >
                    <div className="holo-face holo-face-front">
                      <div className="holo-metallic-rim" aria-hidden="true" />
                      <PosterCardFront anonymous={anonymous} deck={deck} card={card} theme={theme} standalone />
                      <div className="holo-iridescent-foil" aria-hidden="true" />
                      <div className="holo-diagonal-beam" aria-hidden="true" />
                      <div className="holo-sparkle-glints" aria-hidden="true" />
                      <div className="orbit-dim-veil" aria-hidden="true" />
                    </div>

                    <div className="holo-face holo-face-back">
                      <div className="holo-metallic-rim" aria-hidden="true" />
                      <PosterCardBack
                        anonymous={anonymous}
                        deck={deck}
                        card={card}
                        compact={!isHero}
                      />
                      <div className="holo-diagonal-beam" aria-hidden="true" />
                      <div className="orbit-dim-veil" aria-hidden="true" />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Minimalist User-Facing Chapter Dock */}
      <div className="holo-dock">
        <div className="holo-chapter-dots" role="tablist" aria-label="报告章节">
          {deck.cards.map((c, idx) => {
            const active = idx === activeIndex && isPresented
            const visited = dealtSet.has(idx)
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`chapter-dot-btn ${active ? 'is-active' : ''} ${
                  visited ? 'is-visited' : ''
                }`}
                onClick={() => handleSelectCard(idx)}
              >
                <span className="dot-num">{c.slotLabel}</span>
                <span className="dot-title">{c.title}</span>
              </button>
            )
          })}
        </div>

        <div className="holo-primary-controls">
          <button
            type="button"
            className="holo-nav-arrow"
            onClick={() => handleStepNeighbor(-1)}
            disabled={phase === 'splitting' || phase === 'spinning'}
            aria-label="上一张"
          >
            ‹
          </button>

          <button
            type="button"
            className="holo-spin-deal-btn"
            onClick={handlePrimaryAdvance}
            disabled={phase === 'splitting' || phase === 'spinning'}
          >
            <span>
              {phase === 'spinning' || phase === 'splitting'
                ? '正在揭晓…'
                : isLastCard
                  ? '查看全部卡片'
                  : '下一张'}
            </span>
          </button>

          <button
            type="button"
            className="holo-nav-arrow"
            onClick={() => handleStepNeighbor(1)}
            disabled={phase === 'splitting' || phase === 'spinning'}
            aria-label="下一张"
          >
            ›
          </button>

          <span className="dock-divider" aria-hidden="true" />

          <button type="button" className="holo-pill-btn" onClick={handleFlip}>
            {flipped ? '看正面' : '看背面'}
          </button>

          <AnonymousToggle anonymous={anonymous} onToggleAnonymous={onToggleAnonymous} />

          <button
            type="button"
            className="holo-pill-btn"
            onClick={handleSaveSingleCard}
            disabled={savingCard}
          >
            {savingCard ? '保存中…' : '保存卡片'}
          </button>
        </div>
      </div>

      {/* Offscreen Flat Retina Capture Target for Single Card PNG Download */}
      <div className="offscreen-capture" aria-hidden="true">
        <div ref={flatExportRef} className={`flat-card-export theme-${theme}`}>
          <PosterCardFront anonymous={anonymous} deck={deck} card={activeCard} theme={theme} standalone />
        </div>
      </div>
    </div>
  )
}
