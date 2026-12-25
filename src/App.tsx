import { useMemo, useRef, useState } from 'react'
import { collect, type Report } from './collect'
import { LandingConsole } from './components/LandingConsole'
import { PosterLongView } from './components/PosterLongView'
import { PromoLogo, PromoModal } from './components/PromoModal'
import { PromoToast } from './components/PromoToast'
import { RotaryChuckStage } from './components/RotaryChuckStage'
import { SlicedSpreadView } from './components/SlicedSpreadView'
import { PROMO } from './config/promo'
import { narrative } from './narrative'
import { THEMES, type Theme, type ViewMode } from './types/deck'
import { buildImagePrompt, buildMarkdown, downloadFile } from './utils/reportExport'
import { getDefaultReportYear, sliceReportDeck } from './utils/sliceDeck'
import { chuckSound } from './utils/soundEngine'
import './styles/console.css'
import './styles/chuck.css'
import './styles/promo.css'
import './App.css'
import './poster-themes.css'

const SUPPORTED_TZS = [
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Europe/London',
  'America/New_York',
  'UTC',
]

function detectInitialTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (SUPPORTED_TZS.includes(tz)) return tz
  } catch {
    /* fallback */
  }
  return 'Asia/Shanghai'
}

export default function App() {
  const [login, setLogin] = useState('')
  const [today] = useState(() => new Date())
  const [year, setYear] = useState(() => getDefaultReportYear(today))
  const [timezone, setTimezone] = useState(detectInitialTimezone)
  const [token, setToken] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [report, setReport] = useState<Report | null>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [theme, setTheme] = useState<Theme>('gilded')
  const [viewMode, setViewMode] = useState<ViewMode>('carousel')
  const [focusSlot, setFocusSlot] = useState<number | null>(null)
  const [soundOn, setSoundOn] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [promoOpen, setPromoOpen] = useState(false)
  const [promoToastKind, setPromoToastKind] = useState<'card' | 'poster' | null>(null)
  const [promoToastNonce, setPromoToastNonce] = useState(0)

  const posterRef = useRef<HTMLElement>(null)
  const moreMenuRef = useRef<HTMLDetailsElement>(null)

  const deck = useMemo(() => {
    if (!report) return null
    const story = narrative(report)
    return sliceReportDeck(report, story)
  }, [report])

  function closeMoreMenu() {
    if (moreMenuRef.current) moreMenuRef.current.open = false
  }

  function openPromo() {
    setPromoToastKind(null)
    setPromoOpen(true)
  }

  function showPromoToast(kind: 'card' | 'poster') {
    setPromoToastKind(kind)
    setPromoToastNonce(value => value + 1)
  }

  function toggleSound() {
    const next = !soundOn
    setSoundOn(next)
    chuckSound.enabled = next
    if (next) chuckSound.playDetentTick(0.4)
  }

  async function generate() {
    if (status) return
    if (!login.trim()) {
      setError('请输入 GitHub 用户名')
      return
    }
    setError('')
    try {
      const data = await collect(login.trim(), year, timezone, token.trim(), setStatus)
      setViewMode('carousel')
      setFocusSlot(null)
      setReport(data)
    } catch (e) {
      setError(`生成失败：${e instanceof Error ? e.message : '未知错误'}`)
    } finally {
      setStatus('')
    }
  }

  async function savePoster() {
    if (!posterRef.current || !deck || exporting) return
    closeMoreMenu()
    setExporting(true)
    setError('')
    try {
      const { exportPoster } = await import('./exportPoster')
      const png = await exportPoster(posterRef.current, THEMES[theme].background)
      downloadFile(`year-in-git-${deck.report.user.login}-${deck.report.year}.png`, png)
      showPromoToast('poster')
    } catch {
      setError('长图未能完整生成，请稍后重试。')
    } finally {
      setExporting(false)
    }
  }

  const prompt = deck ? buildImagePrompt(deck.report, deck.story) : ''

  return (
    <main className={`app theme-${theme}`}>
      <header className="topbar">
        <div className="topbar-left">
          {deck ? (
            <>
              <button
                type="button"
                className="back-link-btn"
                disabled={exporting}
                onClick={() => {
                  setReport(null)
                  setError('')
                  setShowPrompt(false)
                }}
              >
                ← 重新查询
              </button>
              <span className="active-user-pill">
                @{deck.report.user.login} · {deck.report.year} · {deck.periodLabel}
              </span>
            </>
          ) : (
            <span className="brand-mark">
              <i className="brand-gem" />
              YEAR IN GIT
            </span>
          )}
        </div>

        <div className="topbar-right">
          {!deck && (
            <button type="button" className="promo-entry-btn" onClick={openPromo}>
              <PromoLogo size={18} />
              <span>{PROMO.copy.landingTop}</span>
            </button>
          )}
          {deck && (
            <>
              <div className="mode-segmented" role="tablist" aria-label="视图切换">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'carousel'}
                  className={viewMode === 'carousel' ? 'is-active' : ''}
                  onClick={() => setViewMode('carousel')}
                >
                  单卡旋转
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'spread'}
                  className={viewMode === 'spread' ? 'is-active' : ''}
                  onClick={() => setViewMode('spread')}
                >
                  全部卡片
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'poster'}
                  className={viewMode === 'poster' ? 'is-active' : ''}
                  onClick={() => setViewMode('poster')}
                >
                  长图
                </button>
              </div>

              <button type="button" className="promo-report-entry" onClick={openPromo}>
                <PromoLogo size={16} />
                <span>{PROMO.copy.reportEntry}</span>
              </button>

              <details className="more-menu" ref={moreMenuRef}>
                <summary className="tool-btn">分享与设置</summary>
                <div className="more-popover">
                  <div className="popover-row">
                    <span>卡片配色</span>
                    <select
                      aria-label="卡片配色"
                      disabled={exporting}
                      value={theme}
                      onChange={e => setTheme(e.target.value as Theme)}
                    >
                      {(Object.keys(THEMES) as Theme[]).map(key => (
                        <option key={key} value={key}>
                          {THEMES[key].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="popover-row">
                    <span>交互音效</span>
                    <button
                      type="button"
                      className="popover-mini-btn"
                      onClick={toggleSound}
                    >
                      {soundOn ? '已开启' : '已静音'}
                    </button>
                  </div>

                  <hr className="popover-hr" />

                  <button
                    type="button"
                    className="popover-item is-highlight"
                    onClick={savePoster}
                    disabled={exporting}
                  >
                    {exporting ? '正在合成长图…' : '保存完整长图 (PNG)'}
                  </button>

                  <button
                    type="button"
                    className="popover-item"
                    onClick={() => {
                      closeMoreMenu()
                      downloadFile(
                        `github-${deck.report.user.login}-${deck.report.year}.md`,
                        new Blob([buildMarkdown(deck.report, deck.story)], {
                          type: 'text/markdown',
                        })
                      )
                    }}
                  >
                    下载文字报告 (Markdown)
                  </button>

                  <button
                    type="button"
                    className="popover-item"
                    onClick={() => {
                      closeMoreMenu()
                      setShowPrompt(v => !v)
                    }}
                  >
                    查看 AI 海报提示词
                  </button>
                </div>
              </details>
            </>
          )}
        </div>
      </header>

      {!deck ? (
        <>
          <LandingConsole
            login={login}
            onLoginChange={setLogin}
            year={year}
            maxYear={today.getFullYear()}
            onYearChange={setYear}
            timezone={timezone}
            onTimezoneChange={setTimezone}
            token={token}
            onTokenChange={setToken}
            status={status}
            error={error}
            onGenerate={generate}
          />
          <div className="promo-discover-wrap">
            <button type="button" className="promo-discover-pill" onClick={openPromo}>
              <PromoLogo size={18} />
              <span>{PROMO.copy.landingLead}</span>
              <strong>{PROMO.copy.landingProduct}</strong>
              <span className="promo-discover-action">{PROMO.copy.landingAction}</span>
            </button>
          </div>
        </>
      ) : (
        <section className="report-shell">
          {error && (
            <p role="alert" className="lc-error-box" style={{ marginBottom: 14 }}>
              {error}
            </p>
          )}

          {showPrompt && (
            <div className="prompt-panel">
              <div className="prompt-panel-head">
                <b>海报生图提示词</b>
                <button
                  type="button"
                  className="tool-btn"
                  onClick={() => setShowPrompt(false)}
                >
                  关闭
                </button>
              </div>
              <textarea value={prompt} readOnly />
              <button
                type="button"
                className="tool-btn save-button"
                onClick={() => {
                  navigator.clipboard.writeText(prompt)
                  setCopiedPrompt(true)
                  setTimeout(() => setCopiedPrompt(false), 1800)
                }}
              >
                {copiedPrompt ? '已复制' : '复制提示词'}
              </button>
            </div>
          )}

          {viewMode === 'carousel' && (
            <RotaryChuckStage
              key={deck.deckKey}
              deck={deck}
              theme={theme}
              initialSlot={focusSlot}
              onOpenSpread={() => setViewMode('spread')}
              onSaveSuccess={() => showPromoToast('card')}
            />
          )}

          {viewMode === 'spread' && (
            <SlicedSpreadView
              deck={deck}
              onFocusInChuck={idx => {
                setFocusSlot(idx)
                setViewMode('carousel')
              }}
              onSaveLongPoster={savePoster}
              exporting={exporting}
              theme={theme}
            />
          )}

          {viewMode === 'poster' ? (
            <div className="poster-view-stage">
              <div className="poster-view-bar">
                <button
                  type="button"
                  className="holo-spin-deal-btn"
                  onClick={savePoster}
                  disabled={exporting}
                >
                  {exporting ? '正在合成高清长图…' : '保存高清长图'}
                </button>
              </div>
              <PosterLongView deck={deck} theme={theme} posterRef={posterRef} />
              <div className="promo-poster-tail">
                <div className="promo-poster-end">{PROMO.copy.posterEnd}</div>
                <div className="promo-poster-card">
                  <div className="promo-poster-brand">
                    <PromoLogo size={18} />
                    <span>{PROMO.copy.posterBrand}</span>
                  </div>
                  <h3>{PROMO.copy.posterTitle}</h3>
                  <p>{PROMO.copy.posterDescription}</p>
                  <div className="promo-poster-actions">
                    <button type="button" onClick={openPromo}>了解项目与价格</button>
                    <a href={PROMO.feishuUrl} target="_blank" rel="noopener noreferrer">去飞书看演示 ↗</a>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="offscreen-capture" aria-hidden="true">
              <PosterLongView deck={deck} theme={theme} posterRef={posterRef} />
            </div>
          )}

          {!!deck.report.warnings.length && (
            <details className="footnote-notice">
              <summary>数据统计说明</summary>
              {deck.report.warnings.map(w => (
                <p key={w}>{w}</p>
              ))}
            </details>
          )}
        </section>
      )}

      <PromoToast
        kind={promoToastKind}
        nonce={promoToastNonce}
        onOpenPromo={openPromo}
        onDismiss={() => setPromoToastKind(null)}
      />
      <PromoModal open={promoOpen} onClose={() => setPromoOpen(false)} />
    </main>
  )
}
