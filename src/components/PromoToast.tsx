import { useEffect, useRef, useState } from 'react'

const successMessages = {
  card: '高清卡片已保存',
  cards: '全部 6 张高清卡片已保存',
  poster: '高清长图已保存',
}
export type PromoToastKind = keyof typeof successMessages

interface PromoToastProps {
  kind: PromoToastKind | null
  nonce: number
  onOpenPromo: () => void
  onDismiss: () => void
}

export function PromoToast({ kind, nonce, onOpenPromo, onDismiss }: PromoToastProps) {
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)
  const timerRef = useRef<number | null>(null)
  const exitTimerRef = useRef<number | null>(null)

  const clearTimer = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = null
  }

  const hide = () => {
    clearTimer()
    setVisible(false)
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current)
    exitTimerRef.current = window.setTimeout(() => {
      setMounted(false)
      onDismiss()
    }, 240)
  }

  const startTimer = (duration: number) => {
    clearTimer()
    timerRef.current = window.setTimeout(hide, duration)
  }

  useEffect(() => {
    if (!kind) {
      setVisible(false)
      setMounted(false)
      clearTimer()
      return
    }
    setMounted(true)
    const frame = requestAnimationFrame(() => setVisible(true))
    startTimer(6000)
    return () => cancelAnimationFrame(frame)
  }, [kind, nonce])

  useEffect(() => () => {
    clearTimer()
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current)
  }, [])

  if (!mounted || !kind) return null

  return (
    <aside
      className={`promo-toast ${visible ? 'is-visible' : ''}`}
      role="status"
      onMouseEnter={clearTimer}
      onMouseLeave={() => startTimer(3000)}
    >
      <span className="promo-toast-success">✓ {successMessages[kind]}</span>
      <span className="promo-toast-divider" aria-hidden="true" />
      <button
        type="button"
        className="promo-toast-link"
        onClick={() => {
          hide()
          onOpenPromo()
        }}
      >
        看看可写进简历的 Agent 实战项目 →
      </button>
      <button type="button" className="promo-toast-close" aria-label="关闭提示" onClick={hide}>×</button>
    </aside>
  )
}
