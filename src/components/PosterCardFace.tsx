import type { CardSlice, SlicedDeck } from '../types/deck'
import { fmtNum } from '../utils/sliceDeck'
import { HourStrip } from './HourStrip'
import { CardMedalCrest, SixAxisRadar } from './MedalEmblems'
import { MonthBars } from './MonthBars'

interface PosterSectionProps {
  deck: SlicedDeck
  card: CardSlice
  standalone?: boolean
}

function metricLabel(report: SlicedDeck['report'], key: string, value: number): string {
  return report.unavailableMetrics?.includes(key) ? '暂不可用' : fmtNum(value)
}

export function PosterCardFront({
  deck,
  card,
  standalone = false,
}: PosterSectionProps) {
  const { report, story, hourPeak, dimensions } = deck
  const langTotal = Math.max(
    1,
    report.languages.slice(0, 5).reduce((acc, item) => acc + item.count, 0)
  )

  return (
    <section
      className={`lc-card lc-card-${card.id} ${standalone ? 'is-standalone' : 'is-stacked'}`}
      style={{ '--card-accent': card.accentHex } as React.CSSProperties}
    >
      {/* Clean User-Facing Chapter Header */}
      <header className="lc-card-top">
        <span className="lc-tier-badge">{card.chapter}</span>
        {standalone && (
          <span className="lc-serial">
            {card.slotLabel} / {String(card.total).padStart(2, '0')}
          </span>
        )}
      </header>

      {/* 01: 年度名片 */}
      {card.id === 'cover' && (
        <div className="lc-body lc-cover-body">
          <div className="lc-avatar-halo">
            <svg className="lc-halo-ring" viewBox="0 0 140 140" aria-hidden="true">
              <polygon
                points="70,5 127,37 127,103 70,135 13,103 13,37"
                fill="none"
                stroke="url(#halo-grad)"
                strokeWidth="2.2"
              />
              <circle
                cx="70"
                cy="70"
                r="52"
                fill="none"
                stroke="rgba(245,196,105,0.35)"
                strokeDasharray="4 4"
              />
              <defs>
                <linearGradient id="halo-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFF7D6" />
                  <stop offset="50%" stopColor="#F5C469" />
                  <stop offset="100%" stopColor="#B4781A" />
                </linearGradient>
              </defs>
            </svg>
            <div className="lc-avatar" aria-label={report.user.login}>
              {report.user.login.charAt(0).toUpperCase()}
              {report.user.avatar_url && (
                <img
                  crossOrigin="anonymous"
                  referrerPolicy="no-referrer"
                  src={report.user.avatar_url}
                  alt=""
                  onError={e => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              )}
            </div>
            <span className="lc-year-ribbon">{report.year} · {deck.periodLabel}</span>
          </div>

          <div className="lc-cover-titles">
            <span className="lc-handle">@{report.user.login}</span>
            <h1>{story.kicker}</h1>
            <p>留在仓库里的这一年 · {story.caption}</p>
          </div>

          <div className="lc-pedestal-row">
            <div className="lc-pedestal-item">
              <b>{fmtNum(report.totals.commits)}</b>
              <span>年度提交</span>
            </div>
            <div className="lc-pedestal-item">
              <b>{story.cycle.active} 个月</b>
              <span>活跃月份</span>
            </div>
            <div className="lc-pedestal-item">
              <b>{report.longestStreak} 天</b>
              <span>最长连续提交</span>
            </div>
          </div>
        </div>
      )}

      {/* 02: 年度足迹 */}
      {card.id === 'score' && (
        <div className="lc-body lc-score-body">
          <div className="lc-crest-row">
            <CardMedalCrest kind="score" />
            <div>
              <span className="lc-sub-eyebrow">{story.hero.label}</span>
              <div className="lc-hero-metric">
                <strong>{fmtNum(story.hero.value)}</strong>
                <span>{story.hero.unit}</span>
              </div>
            </div>
          </div>

          {!!story.stats.length && (
            <div className="lc-bento-grid">
              {story.stats.map(item => (
                <div className="lc-bento-tile" key={item.label}>
                  <b>{item.value}</b>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          )}

          <div className="lc-quote-box">
            <p>{story.caption}</p>
          </div>
        </div>
      )}

      {/* 03: 代码时刻 */}
      {card.id === 'rhythm' && (
        <div className="lc-body lc-rhythm-body">
          <div className="lc-rhythm-hero">
            <CardMedalCrest kind="rhythm" />
            <div>
              <h2>
                {story.clock
                  ? story.timeHeading.join('').replace(' / ', ' · ')
                  : '十二个月的提交节律'}
              </h2>
              <p>{story.timeNote || story.cycle.note || '每一次推送都留在了时间轴上。'}</p>
            </div>
          </div>

          <div className="lc-streak-chips">
            <div className="lc-chip">
              <span>最长连续提交</span>
              <b>{report.longestStreak} 天</b>
            </div>
            {story.day && (
              <div className="lc-chip">
                <span>提交最多的一天</span>
                <b>{story.day}</b>
              </div>
            )}
          </div>

          <MonthBars months={report.months} peak={story.cycle.peak} />
          <HourStrip hours={report.hours} peak={hourPeak} />
        </div>
      )}

      {/* 04: 主力仓库 */}
      {card.id === 'repos' && (
        <div className="lc-body lc-repos-body">
          <div className="lc-rhythm-hero">
            <CardMedalCrest kind="repos" />
            <div>
              <h2>这一年，最常回去的仓库</h2>
              <p>{story.repos.length > 0 ? story.intro : '今年公开的自有仓库里还没有提交记录。'}</p>
            </div>
          </div>

          {story.repos.length > 0 ? (
            <div className="lc-repo-list">
              {story.repos.slice(0, 4).map((repo, i) => {
                const percent = story.repoTotal
                  ? Math.round((repo.commits / story.repoTotal) * 100)
                  : 0
                return (
                  <div
                    className={`lc-repo-item ${i === 0 ? 'is-mvp' : ''}`.trim()}
                    key={repo.name}
                  >
                    <div className="lc-repo-head">
                      <span className="lc-repo-rank">{i === 0 ? '♛' : `0${i + 1}`}</span>
                      <b className="lc-repo-name">{repo.name}</b>
                      <span className="lc-repo-commits">{fmtNum(repo.commits)} 次提交</span>
                    </div>
                    <div className="lc-repo-bar">
                      <i style={{ width: `${Math.max(5, percent)}%` }} />
                    </div>
                    <div className="lc-repo-sub">
                      <span>{repo.language || '项目'}</span>
                      <span>占今年提交 {percent}%</span>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="lc-empty-vault">
              <b>{fmtNum(report.user.public_repos)} 个公开仓库</b>
              <span>私有仓库与未推送的本地提交不计入公开统计</span>
            </div>
          )}
        </div>
      )}

      {/* 05: 常用语言 */}
      {card.id === 'stack' && (
        <div className="lc-body lc-stack-body">
          <div className="lc-rhythm-hero">
            <CardMedalCrest kind="stack" />
            <div>
              <h2>{story.languageHeading.join('，')}</h2>
              <p>{story.languageNote || '这一年写下的代码，都留在了仓库里。'}</p>
            </div>
          </div>

          {report.languages.length > 0 && (
            <div className="lc-spectrum-bar" aria-label="语言提交占比">
              {report.languages.slice(0, 5).map((lang, i) => (
                <i
                  key={lang.name}
                  style={{
                    width: `${Math.max(8, (lang.count / langTotal) * 100)}%`,
                    background: `var(--lang-color-${(i % 6) + 1})`,
                  }}
                  title={`${lang.name}`}
                />
              ))}
            </div>
          )}

          <div className="lc-lang-pills">
            {(story.languages.length ? story.languages.slice(0, 6) : ['代码与文档']).map(
              (name, i) => (
                <span className="lc-lang-pill" key={name}>
                  <i style={{ background: `var(--lang-color-${(i % 6) + 1})` }} />
                  <b>{name}</b>
                </span>
              )
            )}
          </div>

          <div className="lc-pedestal-row lc-social-row">
            <div className="lc-pedestal-item">
              <b>{metricLabel(report, 'followers', report.user.followers)}</b>
              <span>关注者</span>
            </div>
            <div className="lc-pedestal-item">
              <b>{metricLabel(report, 'following', report.user.following)}</b>
              <span>正在关注</span>
            </div>
            <div className="lc-pedestal-item">
              <b>{fmtNum(report.user.public_repos)}</b>
              <span>公开仓库</span>
            </div>
          </div>
        </div>
      )}

      {/* 06: 年度收官 */}
      {card.id === 'archive' && (
        <div className="lc-body lc-archive-body">
          <div className="lc-archive-heading">
            <h2>{story.ending.join('，')}</h2>
          </div>

          <div className="lc-radar-wrap">
            <SixAxisRadar dimensions={dimensions} />
          </div>

          {!!story.archive.length && (
            <div className="lc-archive-kv">
              {story.archive.map(item => (
                <div key={item.label}>
                  <span>{item.label}</span>
                  <b>{item.value}</b>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Clean Shareable Card Watermark Footer (No fake hashes, no mismatched system date) */}
      <footer className="lc-card-foot">
        <span>@{report.user.login}</span>
        <span>{deck.periodLabel}</span>
      </footer>
    </section>
  )
}

interface CardBackplateProps {
  deck: SlicedDeck
  card: CardSlice
  compact?: boolean
}

export function PosterCardBack({ deck, card, compact = false }: CardBackplateProps) {
  const { report, story, dimensions } = deck

  return (
    <div
      className={`lc-card-back ${compact ? 'is-ring-back' : ''}`}
      style={{ '--card-accent': card.accentHex } as React.CSSProperties}
    >
      <div className="lc-back-ornament-frame">
        <div className="lc-back-top">
          <span>{report.year} · {deck.periodLabel}</span>
          <span>{card.slotLabel} / {String(card.total).padStart(2, '0')}</span>
        </div>

        <div className="lc-back-center">
          <CardMedalCrest kind={card.id} />
          <strong>{card.title}</strong>
          <span className="lc-back-handle">@{report.user.login}</span>
        </div>

        {!compact && (
          <div className="lc-back-telemetry">
            <div className="lc-back-dims-title">
              <span>年度活跃维度分布</span>
              <b>{story.kicker}</b>
            </div>
            {dimensions.map(dim => (
              <div className="lc-back-dim-row" key={dim.key}>
                <span>{dim.label}</span>
                <div className="lc-back-dim-track">
                  <i style={{ width: `${Math.round(dim.ratio * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="lc-back-foot">
          <span>@{report.user.login}</span>
          <span>YEAR IN GIT</span>
        </div>
      </div>
    </div>
  )
}
