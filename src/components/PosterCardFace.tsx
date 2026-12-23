import type { CardSlice, SlicedDeck } from '../types/deck'
import { calendar } from '../narrative'
import { fmtNum } from '../utils/sliceDeck'
import { CardMedalCrest, SixAxisRadar } from './MedalEmblems'
import { MonthBars } from './MonthBars'

interface PosterSectionProps {
  deck: SlicedDeck
  card: CardSlice
  standalone?: boolean
}

const pct = (n: number) => `${n < .1 && n > 0 ? '<0.1' : +n.toFixed(1)}%`

function Heatmap({ deck }: { deck: SlicedDeck }) {
  const days = calendar(deck.report)
  const peak = Math.max(1, ...days)
  return <div className="mag-heatmap" aria-label="年度贡献热力图">
    <div className="mag-heat-cells">{days.map((n, i) => <i key={i} data-level={Math.ceil(n * 4 / peak)} title={`${n} 次提交`} />)}</div>
  </div>
}

export function PosterCardFront({ deck, card, standalone = false }: PosterSectionProps) {
  const { report, story, hourPeak, dimensions } = deck
  const [lead, ...rest] = story.languages
  const streak = report.longestStreak >= 3

  return (
    <section className={`lc-card magazine-face lc-card-${card.id} ${standalone ? 'is-standalone' : 'is-stacked'}`}>
      <header className="mag-card-head">
        <span>{card.chapter}</span>
        <span className="mag-head-rule" />
        <span>{report.year} · {String(card.index + 1).padStart(2, '0')}</span>
      </header>

      {card.id === 'cover' && <div className="mag-body mag-cover">
        <div className="mag-cover-meta">GITHUB WRAPPED <span>{deck.periodLabel}</span></div>
        <div className="mag-avatar">{report.user.login.charAt(0).toUpperCase()}
          {report.user.avatar_url && <img crossOrigin="anonymous" referrerPolicy="no-referrer" src={report.user.avatar_url} alt="" onError={e => { e.currentTarget.hidden = true }} />}
        </div>
        <div className="mag-cover-title">
          <span className="mag-year">{report.year}</span>
          <h1>留在仓库里的这一年</h1>
          <b>@{report.user.login}</b>
          {report.user.name && <span>{report.user.name}</span>}
        </div>
        <Heatmap deck={deck} />
        <div className="mag-cover-facts">
          <div><b>{fmtNum(report.totals.commits)}</b><span>年度提交</span></div>
          <div><b>{story.cycle.active}</b><span>活跃月份</span></div>
          <div><b>{report.longestStreak} 天</b><span>最长连续提交</span></div>
        </div>
      </div>}

      {card.id === 'score' && <div className="mag-body mag-score">
        <h2>这一年，留下了多少代码</h2>
        <div className="mag-feature">
          <span>{story.hero.label}</span>
          <div><strong>{fmtNum(story.hero.value)}</strong><b>{story.hero.unit}</b></div>
          <p>{story.caption}</p>
        </div>
        {!!story.stats.length && <div className="mag-stats">
          {story.stats.map(item => <div key={item.label}><b>{item.value}</b><span>{item.label}</span></div>)}
        </div>}
        <div className="mag-score-note"><span>年度记录</span><i />{story.kicker}</div>
      </div>}

      {card.id === 'rhythm' && <div className="mag-body mag-rhythm">
        <h2>代码，也有自己的节奏</h2>
        {(story.clock || story.timeHeading.length > 0) && <div className="mag-time">
          {story.clock && <strong>{story.clock}</strong>}
          <p>{story.timeHeading.join('，')}</p>
          {story.timeNote && <span>{story.timeNote}</span>}
        </div>}
        {!!story.day && <div className="mag-day"><span>最忙碌的一天</span><b>{story.day}</b></div>}
        <MonthBars months={report.months} peak={story.cycle.peak} />
        <div className="mag-rhythm-bottom">
          <div><span>{streak ? '最长连续提交' : '全年活跃月份'}</span><b>{streak ? `${report.longestStreak} 天` : `${story.cycle.active} 个月`}</b></div>
          <p>{story.cycle.note}</p>
        </div>
        {hourPeak > 0 && <div className="mag-hours">一天之中，常在 <b>{story.clock || '那段时间'}</b> 写下代码</div>}
      </div>}

      {card.id === 'repos' && <div className="mag-body mag-repos">
        <h2>这一年，花心思最多的项目</h2>
        <p className="mag-intro">{story.intro}</p>
        {story.repos.length ? <div className="mag-repo-list">{story.repos.slice(0, 5).map((repo, i) => {
          const share = repo.commits * 100 / Math.max(1, story.repoTotal)
          return <div className="mag-repo" key={repo.name}>
            <div className="mag-repo-heading"><span>{String(i + 1).padStart(2, '0')}</span><b title={repo.name}>{repo.name}</b><strong>{pct(share)}</strong></div>
            <div className="mag-track"><i style={{ width: `${share}%` }} /></div>
            <div className="mag-repo-meta"><span>{repo.language || '项目'}</span><span>{fmtNum(repo.commits)} 次提交</span></div>
          </div>
        })}</div> : <div className="mag-empty">今年公开仓库里还没有提交记录。</div>}
      </div>}

      {card.id === 'stack' && <div className="mag-body mag-stack">
        <h2>{story.languageHeading.join('，')}</h2>
        {lead ? <>
          <div className="mag-language-feature"><span>最常用语言</span><div><strong>{lead.name}</strong><b>{pct(lead.percent)}</b></div><p>{story.languageNote}</p><div className="mag-track"><i style={{ width: `${lead.percent}%` }} /></div></div>
          {!!rest.length && <div className="mag-language-list"><p>{story.secondaryNote}</p>{rest.slice(0, 5).map(lang => <div key={lang.name}><b>{lang.name}</b><div className="mag-track"><i style={{ width: `${lang.percent}%` }} /></div><span>{pct(lang.percent)}</span></div>)}</div>}
        </> : <p>这一年写下的代码，都留在了仓库里。</p>}
        <div className="mag-cover-facts mag-social-facts">
          <div><b>{report.user.followers.toLocaleString('zh-CN')}</b><span>关注者</span></div>
          <div><b>{report.user.following.toLocaleString('zh-CN')}</b><span>正在关注</span></div>
          <div><b>{report.user.public_repos.toLocaleString('zh-CN')}</b><span>公开仓库</span></div>
        </div>
      </div>}

      {card.id === 'archive' && <div className="mag-body mag-archive">
        <h2>{story.ending.join('，')}</h2>
        <div className="mag-archive-copy">愿明年敲下的每一行代码，都能顺顺利利跑通。</div>
        {!!story.archive.length && <div className="mag-archive-facts">{story.archive.map(item => <div key={item.label}><span>{item.label}</span><b title={String(item.value)}>{item.value}</b></div>)}</div>}
        <div className="mag-radar"><SixAxisRadar dimensions={dimensions} /></div>
        <footer><i /><span>YEAR IN GIT · {report.year}</span><b>@{report.user.login}</b></footer>
      </div>}

      <footer className="mag-card-foot"><span>@{report.user.login}</span><span>{deck.periodLabel}</span></footer>
      <span className="mag-paper-number" aria-hidden="true">{String(card.index + 1).padStart(2, '0')}</span>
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
    <div className={`lc-card-back ${compact ? 'is-ring-back' : ''}`}>
      <div className="lc-back-ornament-frame">
        <div className="lc-back-top"><span>{report.year} · {deck.periodLabel}</span><span>{card.slotLabel} / {String(card.total).padStart(2, '0')}</span></div>
        <div className="lc-back-center"><CardMedalCrest kind={card.id} /><strong>{card.title}</strong><span className="lc-back-handle">@{report.user.login}</span></div>
        {!compact && <div className="lc-back-telemetry">
          <div className="lc-back-dims-title"><span>年度活跃维度分布</span><b>{story.kicker}</b></div>
          {dimensions.map(dim => <div className="lc-back-dim-row" key={dim.key}><span>{dim.label}</span><div className="lc-back-dim-track"><i style={{ width: `${Math.round(dim.ratio * 100)}%` }} /></div></div>)}
        </div>}
        <div className="lc-back-foot"><span>@{report.user.login}</span><span>YEAR IN GIT</span></div>
      </div>
    </div>
  )
}
