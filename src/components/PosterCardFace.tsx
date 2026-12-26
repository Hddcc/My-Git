import type { CardSlice, SlicedDeck, Theme } from '../types/deck'
import { calendar } from '../narrative'
import { fmtNum } from '../utils/sliceDeck'
import { CardMedalCrest, SixAxisRadar } from './MedalEmblems'
import { MonthBars } from './MonthBars'

export interface AnonymousControl {
  anonymous: boolean
  onToggleAnonymous: () => void
}

export function AnonymousToggle({ anonymous, onToggleAnonymous }: AnonymousControl) {
  return (
    <button type="button" className="anonymous-toggle" role="switch" aria-checked={anonymous} onClick={onToggleAnonymous}>
      <span aria-hidden="true" />匿名
    </button>
  )
}

interface PosterSectionProps {
  anonymous: boolean
  deck: SlicedDeck
  card: CardSlice
  theme: Theme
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

export function PosterCardFront({ deck, card, theme, anonymous, standalone = false }: PosterSectionProps) {
  const { report, story, hourPeak, dimensions } = deck
  const [lead, ...rest] = story.languages
  const streak = report.longestStreak >= 3
  const warmMagazine = theme === 'gilded'
  const obsidianTheme = theme === 'obsidian'
  const emeraldTheme = theme === 'emerald'
  const sapphireTheme = theme === 'sapphire'
  const compactLayout = warmMagazine || obsidianTheme || emeraldTheme || sapphireTheme
  const timeHeading = compactLayout
    ? story.timeHeading.map(part => part.replace(/\s*\/\s*/g, ' ').trim())
    : story.timeHeading
  const cycleNote = compactLayout && streak
    ? story.cycle.note.replace(/最久连续提交了 \d+ 天，一直没让绿格子断档。$/, '')
    : story.cycle.note
  const ending = warmMagazine ? ['今年的记录先到这', '明年接着往下写'] : story.ending
  const warmScoreStats = [
    { label: '创建 PR', value: fmtNum(report.totals.pullRequests) },
    { label: '提出 Issue', value: fmtNum(report.totals.issues) },
    { label: '年度总提交', value: fmtNum(report.totals.commits) },
    { label: '新建仓库', value: fmtNum(report.totals.createdRepositories) },
  ]
  const scoreStats = warmMagazine ? warmScoreStats : story.stats
  const archive = obsidianTheme || emeraldTheme || sapphireTheme ? story.archive.slice(0, 3) : story.archive
  const repos = story.repos.slice(0, compactLayout ? 4 : 5)
  const secondaryLanguages = rest.slice(0, compactLayout ? 3 : 5)
  const repoDensity = !compactLayout || !repos.length ? ''
    : repos.length === 1 ? ' is-repo-1' : repos.length <= 3 ? ' is-repo-2-3' : ' is-repo-4'
  const languageDensity = !compactLayout || !lead ? ''
    : !secondaryLanguages.length ? ' is-lang-1' : secondaryLanguages.length === 1 ? ' is-lang-2' : ' is-lang-3-4'

  return (
    <section className={`lc-card magazine-face lc-card-${card.id} ${standalone ? 'is-standalone' : 'is-stacked'}${anonymous ? ' is-anonymous' : ''}`}>
      <header className="mag-card-head">
        <span>{card.chapter}</span>
        <span className="mag-head-rule" />
        <span>{report.year} · {String(card.index + 1).padStart(2, '0')}</span>
      </header>

      {card.id === 'cover' && <div className="mag-body mag-cover">
        <div className="mag-cover-meta">GITHUB WRAPPED {!compactLayout && <span>{deck.periodLabel}</span>}</div>
        <div className="mag-avatar">{report.user.login.charAt(0).toUpperCase()}
          {report.user.avatar_url && <img crossOrigin="anonymous" referrerPolicy="no-referrer" src={report.user.avatar_url} alt="" onError={e => { e.currentTarget.hidden = true }} />}
        </div>
        <div className="mag-cover-title">
          <span className="mag-year">{report.year}</span>
          <h1>留在仓库里的这一年</h1>
          {standalone && <b>@{report.user.login}</b>}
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
        {!!scoreStats.length && <div className="mag-stats">
          {scoreStats.map(item => <div key={item.label}><b>{item.value}</b><span>{item.label}</span></div>)}
        </div>}
        {!compactLayout && <div className="mag-score-note"><span>年度记录</span><i />{story.kicker}</div>}
      </div>}

      {card.id === 'rhythm' && <div className="mag-body mag-rhythm">
        <h2>代码，也有自己的节奏</h2>
        {(story.clock || story.timeHeading.length > 0 || (compactLayout && (story.day || story.timeNote))) && <div className="mag-time">
          {story.clock && <strong>{story.clock}</strong>}
          {compactLayout && !!story.day && <div className="mag-day"><span>最忙碌的一天</span><b>{story.day}</b></div>}
          {(!compactLayout || (!story.timeNote && timeHeading.length > 0)) && <p>{timeHeading.join('，')}</p>}
          {story.timeNote && <span>{story.timeNote}</span>}
        </div>}
        {!compactLayout && !!story.day && <div className="mag-day"><span>最忙碌的一天</span><b>{story.day}</b></div>}
        <MonthBars months={report.months} peak={story.cycle.peak} warmMagazine={warmMagazine} obsidianTheme={obsidianTheme} emeraldTheme={emeraldTheme} sapphireTheme={sapphireTheme} />
        <div className="mag-rhythm-bottom">
          <div><span>{streak ? '最长连续提交' : '全年活跃月份'}</span><b>{streak ? `${report.longestStreak} 天` : `${story.cycle.active} 个月`}</b></div>
          <p>{cycleNote}</p>
        </div>
        {!compactLayout && hourPeak > 0 && <div className="mag-hours">一天之中，常在 <b>{story.clock || '那段时间'}</b> 写下代码</div>}
      </div>}

      {card.id === 'repos' && <div className={`mag-body mag-repos${repoDensity}`}>
        <h2>这一年，花心思最多的项目</h2>
        <p className="mag-intro">{story.intro}</p>
        {repos.length ? <div className="mag-repo-list">{repos.map((repo, i) => {
          const share = repo.commits * 100 / Math.max(1, story.repoTotal)
          return <div className={`mag-repo mag-repo-rank-${i + 1}`} key={repo.name}>
            <div className="mag-repo-heading"><span>{String(i + 1).padStart(2, '0')}</span><b title={repo.name}>{repo.name}</b><strong>{pct(share)}</strong></div>
            <div className="mag-track"><i style={{ width: `${share}%`, minWidth: (emeraldTheme || sapphireTheme) && share > 0 ? 3 : undefined }} /></div>
            <div className="mag-repo-meta"><span>{repo.language || '项目'}</span><span>{fmtNum(repo.commits)} 次提交</span></div>
          </div>
        })}</div> : <div className="mag-empty">今年公开仓库里还没有提交记录。</div>}
      </div>}

      {card.id === 'stack' && <div className={`mag-body mag-stack${languageDensity}`}>
        <h2>{story.languageHeading.join('，')}</h2>
        {lead ? <>
          <div className="mag-language-feature"><span>最常用语言</span><div><strong>{lead.name}</strong><b>{pct(lead.percent)}</b></div><p>{story.languageNote}</p><div className="mag-track"><i style={{ width: `${lead.percent}%` }} /></div></div>
          {!!secondaryLanguages.length && <div className="mag-language-list">{!compactLayout && <p>{story.secondaryNote}</p>}{secondaryLanguages.map((lang, i) => <div className={`mag-language-rank-${i + 2}`} key={lang.name}><b>{lang.name}</b><div className="mag-track"><i style={{ width: `${lang.percent}%` }} /></div><span>{pct(lang.percent)}</span></div>)}</div>}
        </> : <p>这一年写下的代码，都留在了仓库里。</p>}
        <div className="mag-cover-facts mag-social-facts">
          <div><b>{report.user.followers.toLocaleString('zh-CN')}</b><span>关注者</span></div>
          <div><b>{report.user.following.toLocaleString('zh-CN')}</b><span>正在关注</span></div>
          <div><b>{report.user.public_repos.toLocaleString('zh-CN')}</b><span>公开仓库</span></div>
        </div>
      </div>}

      {card.id === 'archive' && <div className="mag-body mag-archive">
        <h2>{ending.join('，')}</h2>
        <div className="mag-archive-copy">愿明年敲下的每一行代码，都能顺顺利利跑通。</div>
        {!!archive.length && <div className="mag-archive-facts">{archive.map(item => <div key={item.label}><span>{item.label}</span><b title={String(item.value)}>{item.value}</b></div>)}</div>}
        <div className="mag-radar"><SixAxisRadar dimensions={dimensions} warmMagazine={warmMagazine} obsidianTheme={obsidianTheme} emeraldTheme={emeraldTheme} sapphireTheme={sapphireTheme} /></div>
        {!compactLayout && <footer><i /><span>YEAR IN GIT · {report.year}</span><b>@{report.user.login}</b></footer>}
      </div>}

      {(standalone || card.index === 5) && <footer className={`mag-card-foot ${compactLayout && card.id === 'archive' ? 'mag-card-foot-archive' : ''}`}>
        <span>@{report.user.login}</span>
        {!compactLayout && <span>{deck.periodLabel}</span>}
        {compactLayout && card.id === 'archive' && <span className="mag-card-foot-mark"><svg width="44" height="13" viewBox="0 0 52 16" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><g fill={sapphireTheme ? '#B6CCE8' : emeraldTheme ? '#B8D6CC' : obsidianTheme ? '#E6C27A' : '#26221E'}><rect x="0" y="0" width="2" height="16"/><rect x="4" y="0" width="1" height="16"/><rect x="7" y="0" width="3" height="16"/><rect x="12" y="0" width="1" height="16"/><rect x="15" y="0" width="2" height="16"/><rect x="20" y="0" width="4" height="16"/><rect x="26" y="0" width="1" height="16"/><rect x="29" y="0" width="2" height="16"/><rect x="34" y="0" width="1" height="16"/><rect x="37" y="0" width="3" height="16"/><rect x="43" y="0" width="2" height="16"/><rect x="48" y="0" width="4" height="16"/></g></svg><span>YEAR IN GIT · {report.year}</span></span>}
      </footer>}
      {!compactLayout && <span className="mag-paper-number" aria-hidden="true">{String(card.index + 1).padStart(2, '0')}</span>}
    </section>
  )
}

interface CardBackplateProps {
  anonymous: boolean
  deck: SlicedDeck
  card: CardSlice
  compact?: boolean
}

export function PosterCardBack({ deck, card, anonymous, compact = false }: CardBackplateProps) {
  const { report, story, dimensions } = deck
  return (
    <div className={`lc-card-back ${anonymous ? 'is-anonymous' : ''} ${compact ? 'is-ring-back' : ''}`}>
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
