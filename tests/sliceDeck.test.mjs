import { test } from 'node:test'
import assert from 'node:assert/strict'
import { narrative } from '../src/narrative.ts'
import { getDefaultReportYear, getReportPeriodLabel, sliceReportDeck } from '../src/utils/sliceDeck.ts'

function makeReport(overrides = {}) {
  return {
    user: {
      login: 'test-coder', name: 'Test Coder', avatar_url: '',
      public_repos: 5, followers: 12, following: 8,
    },
    year: 2026,
    timezone: 'Asia/Shanghai',
    totals: {
      commits: 100, pullRequests: 8, mergedPullRequests: 5, issues: 3,
      releases: 2, createdRepositories: 1, participatedRepositories: 3,
    },
    months: [2, 4, 5, 7, 9, 8, 11, 10, 13, 12, 9, 10],
    hours: Array.from({ length: 24 }, (_, hour) => hour === 15 ? 20 : 0),
    longestStreak: 8,
    mostActiveDate: '2026-09-18',
    languages: [{ name: 'TypeScript', count: 64 }, { name: 'CSS', count: 25 }],
    repos: [
      { name: 'my-app', html_url: 'https://example.invalid/my-app', created_at: '2026-01-01', language: 'TypeScript', fork: false, commits: 64 },
      { name: 'my-tools', html_url: 'https://example.invalid/my-tools', created_at: '2024-01-01', language: 'CSS', fork: false, commits: 25 },
    ],
    warnings: [],
    ...overrides,
  }
}

test('getDefaultReportYear picks current year from March onward', () => {
  assert.equal(getDefaultReportYear(new Date('2026-12-23T12:00:00Z')), 2026)
  assert.equal(getDefaultReportYear(new Date('2026-06-15T12:00:00Z')), 2026)
  assert.equal(getDefaultReportYear(new Date('2027-01-10T12:00:00Z')), 2026)
})

test('report period distinguishes year-to-date from complete years', () => {
  const today = new Date('2026-12-23T12:00:00Z')
  assert.equal(getReportPeriodLabel(2026, today), '截至 12 月 23 日')
  assert.equal(getReportPeriodLabel(2025, today), '2025 年全年')
})

test('sliceReportDeck builds six user-facing annual report chapters', () => {
  const report = makeReport()
  const deck = sliceReportDeck(report, narrative(report))
  assert.deepEqual(deck.cards.map(card => card.chapter), [
    '年度名片', '年度足迹', '代码时刻', '主力仓库', '常用语言', '年度收官',
  ])
  assert.equal(deck.dimensions.length, 6)
  assert.ok(deck.dimensions.every(dimension => dimension.ratio >= 0.08 && dimension.ratio <= 1))
  assert.equal(deck.hourPeak, 20)
})

test('sliceReportDeck handles a report with no public commits', () => {
  const report = makeReport({
    totals: { commits: 0, pullRequests: 0, mergedPullRequests: 0, issues: 0, releases: 0, createdRepositories: 0, participatedRepositories: 0 },
    months: Array(12).fill(0),
    hours: Array(24).fill(0),
    longestStreak: 0,
    mostActiveDate: '',
    languages: [],
    repos: [],
    user: { login: 'quiet-coder', name: null, avatar_url: '', public_repos: 3, followers: 2, following: 1 },
  })
  const deck = sliceReportDeck(report, narrative(report))
  assert.equal(deck.cards.length, 6)
  assert.equal(deck.cards[3].subtitle, '公开仓库')
  assert.equal(deck.hourPeak, 0)
})
