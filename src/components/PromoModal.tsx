import { useEffect, useRef, useState } from 'react'
import { PROMO } from '../config/promo'

interface PromoModalProps {
  open: boolean
  onClose: () => void
}

function FallbackLogo() {
  return (
    <svg className="promo-logo-fallback" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1.25" y="1.25" width="21.5" height="21.5" rx="6" fill="#17140f" stroke="#E6C27A" strokeWidth="1.5" />
      <path d="M7.3 8.1 4.7 12l2.6 3.9M16.7 8.1l2.6 3.9-2.6 3.9M14.2 6.5 9.8 17.5" fill="none" stroke="#F2D79B" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function PromoLogo({ size = 18 }: { size?: number }) {
  const [failed, setFailed] = useState(false)
  if (!PROMO.logoSrc || failed) {
    return <span className="promo-logo" style={{ width: size, height: size }}><FallbackLogo /></span>
  }
  return (
    <span className="promo-logo" style={{ width: size, height: size }}>
      <img src={PROMO.logoSrc} alt="" onError={() => setFailed(true)} />
    </span>
  )
}

function QrImage({ src, label }: { src: string; label: string }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className="promo-qr-item">
      <div className="promo-qr-frame">
        {src && !failed ? (
          <img src={src} alt={`${label}二维码`} onError={() => setFailed(true)} />
        ) : (
          <div className="promo-qr-fallback" aria-label={`${label}二维码暂未配置`}>
            <span aria-hidden="true" />
            <small>二维码待配置</small>
          </div>
        )}
      </div>
      <span>{label}</span>
    </div>
  )
}

function fallbackCopy(text: string): boolean {
  const input = document.createElement('textarea')
  input.value = text
  input.setAttribute('readonly', '')
  Object.assign(input.style, {
    position: 'fixed',
    opacity: '0',
    pointerEvents: 'none',
    left: '-9999px',
  })
  document.body.appendChild(input)
  input.select()
  input.setSelectionRange(0, input.value.length)
  let copied = false
  try {
    copied = document.execCommand('copy')
  } finally {
    input.remove()
  }
  return copied
}

export function PromoModal({ open, onClose }: PromoModalProps) {
  const [mounted, setMounted] = useState(open)
  const [visible, setVisible] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef<number | null>(null)
  const exitTimerRef = useRef<number | null>(null)
  const qrWrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) {
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current)
      setMounted(true)
      const frame = requestAnimationFrame(() => setVisible(true))
      return () => cancelAnimationFrame(frame)
    }
    setVisible(false)
    setQrOpen(false)
    exitTimerRef.current = window.setTimeout(() => setMounted(false), 240)
    return () => {
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current)
    }
  }, [open])

  useEffect(() => {
    if (!mounted) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [mounted])

  useEffect(() => {
    if (!mounted) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      if (qrOpen) setQrOpen(false)
      else onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mounted, onClose, qrOpen])

  useEffect(() => () => {
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current)
  }, [])

  async function copyQqGroup() {
    let success = false
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(PROMO.qqGroup)
        success = true
      } catch {
        success = fallbackCopy(PROMO.qqGroup)
      }
    } else {
      success = fallbackCopy(PROMO.qqGroup)
    }
    if (!success) return
    setCopied(true)
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000)
  }

  if (!mounted) return null

  return (
    <div
      className={`promo-modal-layer ${visible ? 'is-visible' : ''}`}
      role="presentation"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="promo-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="promo-modal-title"
        onMouseDown={event => {
          if (!qrOpen) return
          const target = event.target as Node
          if (!qrWrapRef.current?.contains(target)) setQrOpen(false)
        }}
      >
        <div className="promo-modal-brandbar">
          <div className="promo-brand-lockup"><PromoLogo size={22} /><strong>{PROMO.organization}</strong></div>
          <button type="button" className="promo-close" aria-label="关闭项目预览" onClick={onClose}>×</button>
        </div>

        <div className="promo-modal-intro">
          <h2 id="promo-modal-title">{PROMO.copy.title}</h2>
          <p>{PROMO.copy.subtitle}</p>
        </div>

        <div className="promo-benefits">
          {PROMO.copy.benefits.map(item => (
            <div className="promo-benefit" key={item.index}>
              <span className="promo-benefit-index">{item.index}</span>
              <div>
                <strong>{item.title}</strong>
                <p>{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="promo-pricing">
          <div className="promo-price-card">
            <div className="promo-price-head">
              <strong>{PROMO.pricing.standard.name}</strong>
              <span><b>{PROMO.pricing.standard.price}</b><del>{PROMO.pricing.standard.originalPrice}</del></span>
            </div>
            <p>{PROMO.pricing.standard.description}</p>
          </div>
          <div className="promo-price-card is-featured">
            <div className="promo-price-head">
              <strong>{PROMO.pricing.support.name}</strong>
              <span><b>{PROMO.pricing.support.price}</b><del>{PROMO.pricing.support.originalPrice}</del></span>
            </div>
            <p>{PROMO.pricing.support.description}</p>
          </div>
        </div>

        <div className="promo-modal-actions">
          <div className="promo-secondary-actions">
            <button
              type="button"
              className={`promo-secondary-btn ${copied ? 'is-copied' : ''}`}
              onClick={copyQqGroup}
            >
              {copied ? '✓ 已复制 QQ 群号' : `复制咨询 QQ 群 · ${PROMO.qqGroup}`}
            </button>
            <div className="promo-qr-wrap" ref={qrWrapRef}>
              <button type="button" className="promo-secondary-btn" onClick={() => setQrOpen(v => !v)} aria-expanded={qrOpen}>
                扫码咨询
              </button>
              <div className={`promo-qr-popover ${qrOpen ? 'is-open' : ''}`} aria-hidden={!qrOpen}>
                <strong>{PROMO.copy.qrTitle}</strong>
                <div className="promo-qr-grid">
                  <QrImage src={PROMO.wechatQrSrc} label="微信交流群" />
                  <QrImage src={PROMO.qqQrSrc} label="QQ 交流群" />
                </div>
                <p>小红书 · {PROMO.xiaohongshu}</p>
              </div>
            </div>
          </div>
          <a className="promo-primary-btn" href={PROMO.feishuUrl} target="_blank" rel="noopener noreferrer">
            去飞书看完整演示与目录 ↗
          </a>
        </div>
      </section>
    </div>
  )
}
