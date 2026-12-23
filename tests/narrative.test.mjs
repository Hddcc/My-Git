import { test } from 'node:test'
import assert from 'node:assert/strict'
import { narrative, rhythm } from '../src/narrative.ts'

function report(months, totals = {}, followers = 5, date = '2026-04-12') {
  const commits = months.reduce((a,b) => a+b)
  return {
    year: 2026, months, mostActiveDate: date, longestStreak: 2,
    hours: Array.from({length:24}, (_,i) => i === 22 ? commits : 0),
    user: {followers,public_repos:8}, languages:[{name:'Go',count:commits}],
    repos: [{name:'demo', commits}],
    totals:{ commits, createdRepositories:1, issues:0, releases:0, mergedPullRequests:0, pullRequests:0, ...totals },
  }
}
const cases = [
  [report(Array(12).fill(10), {mergedPullRequests:28,pullRequests:35,issues:6}), 'collaboration',28,'12 个月里有 12 个月都亮着绿格子',['合并 PR 数','年度主战场仓库名','最忙的一天']],
  [report([0,0,0,5,0,0,0,1,0,0,0,1],{},80), 'community',80,'单月占了全年的 71%',['关注者数','公开仓库数','主力语言']],
  [report([0,0,0,50,45,40,5,5,5,5,5,5], {createdRepositories:5}), 'maker',165,'前 3 个月几乎一片空白，直到 4 月到 6 月突然密了起来。',['年度主战场仓库名','最忙的一天','最长连续提交天数']],
  [report([1,0,2,0,0,3,0,2,0,2,0,2],{},1,''), 'light',12,'全年有 6 个月亮过绿格子',['年度总提交数','最活跃月份','主力语言']],
]
for (const [data,focus,value,note,labels] of cases) test(focus, () => {
  const story = narrative(data)
  assert.equal(story.first,focus)
  assert.equal(story.hero.value,value)
  assert.ok(story.cycle.note.includes(note))
  assert.deepEqual(story.archive.map(x => x.label),labels)
  assert.ok(story.archive.every(x => x.value))
  assert.equal(story.highlights.length,2)
  assert.ok(story.stats.every(x => x.value !== '0'))
  if (focus === 'community') assert.ok(!JSON.stringify(story.stats).includes('PR'))
  if (focus === 'light') assert.equal(story.caption,'今年只推了 12 次代码。GitHub 上安静的日子，大概都在忙屏幕之外的生活。')
})
test('Chinese clock and missing hour', () => {
  const data = report([12])
  const periods = ['凌晨','上午','中午','下午','晚上','夜里']
  for (let h = 0; h < 24; h++) {
    data.hours = Array.from({length:24}, (_,i) => +(i === h))
    const story = narrative(data)
    const prefix = periods[[6,12,13,18,22,24].findIndex(end => h < end)]
    assert.equal(story.clock, `${prefix} ${h % 12 || 12} 点`)
    assert.equal(story.timeHeading[0],story.clock + (h >= 18 && h < 22 ? '以后，' : '前后，'))
    assert.ok(story.timeNote)
  }
  data.hours.fill(0)
  assert.deepEqual(narrative(data).timeHeading,[])
})
test('missing names and language groups', () => {
  const data = report(Array(12).fill(5))
  data.repos[0].name = ' '
  data.languages = [{}, {name:' '}]
  assert.equal(narrative(data).languageNote,'')
  assert.equal(narrative(data).caption,'全年 60 次提交，分布在 12 个月里。大改动和小修补，都在这儿了。')
  data.languages = [{name:'TypeScript'},{}]
  assert.equal(narrative(data).languageHeading[1],'都在写 TypeScript')
  data.languages.push({name:'PowerShell'})
  assert.equal(narrative(data).languageHeading[1],'偶尔也写 PowerShell')
  data.languages.push({name:'Go'},{name:'C'})
  assert.equal(narrative(data).languageHeading[0],'写过 4 种语言，')
})
test('thresholds, missing facts and dates', () => {
  const data = report(Array(12).fill(5),{},1,'2026-02-29')
  const story = narrative(data)
  assert.equal(story.day,'')
  assert.equal(story.first,'depth')
  assert.equal(story.archive.length,3)
  data.totals.releases = 1
  assert.equal(narrative(data).first,'delivery')
  assert.equal(rhythm([1,4,4,1],7).note,'1 月到 3 月贡献了全年 90% 的提交。那几个月，你大概一头扎进了某个大目标里。最久连着提交了 7 天，没让绿格子断档。')
  assert.equal(rhythm([2,2,2,2,2],6).note,'全年有 5 个月亮过绿格子，主要集中在 1 月前后。')
})
