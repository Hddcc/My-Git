type Repo = {
  name: string
  html_url: string
  created_at: string
  pushed_at?: string
  language: string | null
  fork: boolean
  commits: number
  owner?: { login: string; avatar_url: string }
}

type User = {
  login: string
  name: string | null
  avatar_url: string
  public_repos: number
  followers: number
  following: number
}

type Commit = {
  sha?: string
  commit: { author?: { date: string }; committer?: { date: string } }
  repository?: { name: string; full_name?: string; html_url?: string; fork?: boolean }
}

type Release = {
  author?: { login: string }
  published_at: string | null
  draft: boolean
}

export type Report = {
  user: User
  year: number
  timezone: string
  totals: {
    commits: number
    pullRequests: number
    mergedPullRequests: number
    issues: number
    releases: number
    createdRepositories: number
    participatedRepositories: number
  }
  months: number[]
  hours: number[]
  longestStreak: number
  mostActiveDate: string
  daily?: Record<string, number>
  languages: { name: string; count: number }[]
  repos: Repo[]
  warnings: string[]
  unavailableMetrics?: string[]
}

class RateLimitError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'RateLimitError'
  }
}

function computeStreaks(days: Map<string, number>) {
  let longestStreak = 0
  let streak = 0
  let previous = 0
  let mostActiveDate = ''
  for (const day of [...days.keys()].sort()) {
    const time = Date.parse(day)
    streak = time - previous === 86400000 ? streak + 1 : 1
    longestStreak = Math.max(streak, longestStreak)
    previous = time
    if ((days.get(day) || 0) > (days.get(mostActiveDate) || 0)) {
      mostActiveDate = day
    }
  }
  return { longestStreak, mostActiveDate }
}

export async function collect(
  login: string,
  year: number,
  timezone: string,
  token: string,
  progress: (s: string) => void
): Promise<Report> {
  const cacheKey = `year-in-git:v7:${login.trim().toLowerCase()}:${year}:${timezone}`
  const useCache = !token && year < new Date().getFullYear()
  if (useCache && typeof sessionStorage !== 'undefined') {
    const cached = sessionStorage.getItem(cacheKey)
    if (cached) {
      try {
        return JSON.parse(cached) as Report
      } catch {
        /* ignore corrupt cache */
      }
    }
  }

  async function github<T>(path: string, customAccept?: string): Promise<T> {
    const response = await fetch(`https://api.github.com${path}`, {
      headers: {
        Accept: customAccept || 'application/vnd.github+json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    if (!response.ok) {
      const remaining = response.headers.get('x-ratelimit-remaining')
      const reset = response.headers.get('x-ratelimit-reset')
      let detail = ''
      try {
        const body = (await response.json()) as { message?: string }
        detail = body.message || ''
      } catch {
        /* response may not be JSON */
      }
      if (response.status === 403 || response.status === 429) {
        const resetText = reset ? new Date(Number(reset) * 1000).toLocaleTimeString() : ''
        const isQuota = remaining === '0' || /rate limit/i.test(detail)
        const reason = isQuota
          ? `GitHub API 请求额度已达上限${resetText ? `（约 ${resetText} 重置）` : ''}。可展开下方填写 GitHub Token 解锁完整限额。`
          : `GitHub 拒绝了请求（403）：${detail || '可能是网络或 API 权限限制'}。`
        if (isQuota) throw new RateLimitError(reason)
        throw new Error(reason)
      }
      if (response.status === 404) {
        throw new Error(`未找到 GitHub 用户 @${login}，请确认用户名拼写。`)
      }
      throw new Error(
        `GitHub API ${response.status} ${response.statusText}${detail ? `：${detail}` : ''}`
      )
    }
    return response.json()
  }

  async function* pages<T>(path: string) {
    const separator = path.includes('?') ? '&' : '?'
    for (let page = 1; ; page++) {
      const batch = await github<T[]>(`${path}${separator}per_page=100&page=${page}`)
      yield* batch
      if (batch.length < 100) break
    }
  }

  /**
   * Fallback collector using GitHub's independent Search API rate-limit bucket (10 req/min)
   * when unauthenticated Core REST API quota (60/hr) is temporarily exhausted.
   */
  const incomplete = 'GitHub 未返回完整的提交明细，无法生成准确的年度报告。请稍后重试或填写 GitHub Token。'

  // Each collector gets a fresh accumulator: never mix a partial REST run with Search.
  function commitStats() {
    const days = new Map<string, number>()
    const hours = Array<number>(24).fill(0)
    const seen = new Set<string>()
    const local = new Intl.DateTimeFormat('sv-SE', {
      timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', hourCycle: 'h23',
    })
    function add(repo: Repo, item: Commit) {
      const raw = item.commit.author?.date || item.commit.committer?.date
      if (!raw || !Number.isFinite(Date.parse(raw))) throw new Error(incomplete)
      const key = `${repo.name}:${item.sha}`
      if (item.sha && seen.has(key)) return
      if (item.sha) seen.add(key)
      const parts = local.formatToParts(new Date(raw))
      const get = (type: string) => parts.find(p => p.type === type)!.value
      if (+get('year') !== year) return
      const day = `${year}-${get('month')}-${get('day')}`
      days.set(day, (days.get(day) || 0) + 1)
      hours[+get('hour')]++
      repo.commits++
    }
    function summarize() {
      const months = Array<number>(12).fill(0)
      let commits = 0
      for (const [day, count] of days) {
        months[Number(day.slice(5, 7)) - 1] += count
        commits += count
      }
      return { days, hours, months, commits, ...computeStreaks(days) }
    }
    return { add, summarize }
  }

  async function collectViaSearchBucket(): Promise<Report> {
    const warnings: string[] = []
    const owner = login.trim()
    progress('正在通过 GitHub 搜索通道读取公开仓库…')

    const repoSearch = await github<{
      total_count: number
      items: Repo[]
      incomplete_results?: boolean
    }>(`/search/repositories?q=${encodeURIComponent(`user:${owner} fork:false`)}&sort=updated&per_page=100`)

    if (repoSearch.incomplete_results || repoSearch.total_count !== repoSearch.items.length) {
      throw new Error(incomplete)
    }
    const firstOwner = repoSearch.items[0]?.owner
    let resolvedLogin = firstOwner?.login || owner
    let avatarUrl = firstOwner?.avatar_url || `https://github.com/${encodeURIComponent(owner)}.png`

    if (!firstOwner) {
      const userSearch = await github<{
        total_count: number
        items: { login: string; avatar_url: string }[]
      }>(`/search/users?q=${encodeURIComponent(`user:${owner}`)}&per_page=1`)
      if (!userSearch.items.length) {
        throw new Error(`未找到 GitHub 用户 @${owner}，请确认用户名拼写。`)
      }
      resolvedLogin = userSearch.items[0].login
      avatarUrl = userSearch.items[0].avatar_url
    }

    const user: User = {
      login: resolvedLogin,
      name: null,
      avatar_url: avatarUrl,
      public_repos: repoSearch.total_count,
      followers: 0,
      following: 0,
    }

    const repoMap = new Map<string, Repo>()
    for (const r of repoSearch.items) {
      if (!r.fork) repoMap.set(r.name, { ...r, commits: 0 })
    }

    const stats = commitStats()
    progress(`正在检索 ${year} 年度提交轨迹…`)
    // GitHub Commit Search does not reliably honor `fork:false` in this query
    // and can return zero results even when the user's repositories contain commits.
    // Repositories are already restricted to non-forks above, so filter at the
    // repository level instead of excluding the entire search result set here.
    const commitQuery = `author:${resolvedLogin} user:${resolvedLogin} author-date:${year - 1}-12-31..${year + 1}-01-01`
    // Reserve three anonymous Search requests for PRs and issues.
    const maxPages = firstOwner ? 6 : 5
    const results = new Set<string>()
    let expected: number | undefined
    for (let page = 1; page <= maxPages; page++) {
      const res = await github<{
        total_count: number
        incomplete_results?: boolean
        items: Commit[]
      }>(
        `/search/commits?q=${encodeURIComponent(commitQuery)}&sort=author-date&order=desc&per_page=100&page=${page}`,
        'application/vnd.github.cloak-preview+json'
      )
      expected ??= res.total_count
      if (res.incomplete_results || expected !== res.total_count || expected > maxPages * 100) {
        throw new Error(incomplete)
      }
      for (const item of res.items) {
        if (!item.repository?.name || !item.sha) throw new Error(incomplete)
        results.add(`${item.repository.name}:${item.sha}`)
        if (item.repository.fork) continue
        const repo = repoMap.get(item.repository.name)
        if (!repo) throw new Error(incomplete)
        stats.add(repo, item)
      }
      if (results.size === expected || res.items.length < 100) break
    }
    if (results.size !== expected) throw new Error(incomplete)
    const { days, months, hours, commits, longestStreak, mostActiveDate } = stats.summarize()

    const languageCounts = new Map<string, number>()
    for (const repo of repoMap.values()) {
      if (repo.language && repo.commits) {
        languageCounts.set(repo.language, (languageCounts.get(repo.language) || 0) + repo.commits)
      }
    }

    progress('统计 Pull Request 与 Issue…')
    async function count(filter: string) {
      const q = `author:${resolvedLogin} is:public ${filter}:${year}-01-01..${year}-12-31`
      try {
        const result = await github<{ total_count: number }>(
          `/search/issues?q=${encodeURIComponent(q)}&per_page=1`
        )
        return result.total_count
      } catch {
        warnings.push(`未能读取 ${filter === 'is:pr created' ? 'Pull Request' : filter === 'is:pr is:merged merged' ? '合并 Pull Request' : 'Issue'} 统计`)
        return 0
      }
    }

    const pullRequests = await count('is:pr created')
    const mergedPullRequests = await count('is:pr is:merged merged')
    const issues = await count('is:issue created')

    const repos = [...repoMap.values()].sort((a, b) => b.commits - a.commits)
    const languages = [...languageCounts]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
    const createdRepositories = repos.filter(r => r.created_at.startsWith(`${year}-`)).length
    const participatedRepositories = repos.filter(r => r.commits > 0).length
    warnings.push('部分 GitHub 资料暂不可用，年度报告中会明确标示未能读取的内容。')

    return {
      user,
      year,
      timezone,
      totals: {
        commits,
        pullRequests,
        mergedPullRequests,
        issues,
        releases: 0,
        createdRepositories,
        participatedRepositories,
      },
      months,
      hours,
      longestStreak,
      mostActiveDate,
      daily: Object.fromEntries(days),
      languages,
      repos,
      warnings,
      unavailableMetrics: ['followers', 'following', 'releases'],
    }
  }

  try {
    const warnings: string[] = []
    const owner = encodeURIComponent(login.trim())
    progress('读取 GitHub 用户资料…')
    const user = await github<User>(`/users/${owner}`)
    progress('读取公开仓库…')
    const repos: Repo[] = []
    for await (const repo of pages<Repo>(`/users/${owner}/repos?type=owner&sort=pushed`)) {
      if (!repo.fork) repos.push({ ...repo, commits: 0 })
    }

    // Skip repositories that haven't been pushed to since before the target year
    const cutoff = `${year - 1}-12-30`
    const activeCandidateRepos = repos.filter(
      r => !r.pushed_at || r.pushed_at >= cutoff || r.created_at >= cutoff
    )

    const stats = commitStats()
    const languageCounts = new Map<string, number>()
    const range = `since=${year - 1}-12-31T00:00:00Z&until=${year + 1}-01-02T00:00:00Z`
    const path = (repo: Repo) => `/repos/${owner}/${encodeURIComponent(repo.name)}`
    for (const [i, repo] of activeCandidateRepos.entries()) {
      progress(`读取提交记录（${i + 1}/${activeCandidateRepos.length}）：${repo.name}`)
      try {
        for await (const item of pages<Commit>(`${path(repo)}/commits?author=${owner}&${range}`)) {
          stats.add(repo, item)
        }
      } catch (err) {
        if (err instanceof RateLimitError) throw err
        if (err instanceof Error && /Git Repository is empty/i.test(err.message)) continue
        throw new Error(`仓库 ${repo.name} 的提交记录未能完整读取，请稍后重试。`, { cause: err })
      }
      if (repo.language && repo.commits) {
        languageCounts.set(repo.language, (languageCounts.get(repo.language) || 0) + repo.commits)
      }
    }

    progress('统计 Pull Request、Issue 和 Release…')
    async function count(filter: string) {
      const q = `author:${user.login} is:public ${filter}:${year}-01-01..${year}-12-31`
      try {
        const result = await github<{ total_count: number }>(
          `/search/issues?q=${encodeURIComponent(q)}&per_page=1`
        )
        return result.total_count
      } catch {
        warnings.push(`未能读取 ${filter} 统计`)
        return 0
      }
    }
    const pullRequests = await count('is:pr created')
    const mergedPullRequests = await count('is:pr is:merged merged')
    const issues = await count('is:issue created')

    let releases = 0
    const releaseCandidates = activeCandidateRepos.filter(r => r.commits > 0).slice(0, 15)
    for (const [i, repo] of releaseCandidates.entries()) {
      progress(`读取发布记录（${i + 1}/${releaseCandidates.length}）`)
      try {
        for await (const release of pages<Release>(`${path(repo)}/releases`)) {
          if (
            !release.draft &&
            release.author?.login === user.login &&
            release.published_at?.startsWith(`${year}-`)
          ) {
            releases++
          }
        }
      } catch {
        warnings.push(`仓库 ${repo.name} 的发布记录未能完整读取`)
      }
    }

    const { days, months, hours, commits, longestStreak, mostActiveDate } = stats.summarize()
    const languages = [...languageCounts]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
    const createdRepositories = repos.filter(r => r.created_at.startsWith(`${year}-`)).length
    const participatedRepositories = repos.filter(r => r.commits > 0).length
    const totals = {
      commits,
      pullRequests,
      mergedPullRequests,
      issues,
      releases,
      createdRepositories,
      participatedRepositories,
    }
    const result: Report = {
      user,
      year,
      timezone,
      totals,
      months,
      hours,
      longestStreak,
      mostActiveDate,
      daily: Object.fromEntries(days),
      languages,
      repos: repos.sort((a, b) => b.commits - a.commits),
      warnings,
    }

    if (useCache && typeof sessionStorage !== 'undefined') {
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify(result))
      } catch {
        /* ignore storage quota */
      }
    }
    return result
  } catch (err) {
    if (err instanceof RateLimitError && !token) {
      return collectViaSearchBucket()
    }
    throw err
  }
}
