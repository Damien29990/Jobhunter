import assert from 'node:assert/strict'
import test from 'node:test'
import { filterJobsByFoundPeriod, sortJobs } from './jobSort.js'

const jobs = [
  { id: 1, match_score: 70, created_at: '2026-10-01T10:00:00+08:00', expired: false },
  { id: 2, match_score: 90, created_at: '2026-10-03T10:00:00+08:00', expired: false },
  { id: 3, match_score: 80, created_at: '2026-10-02T10:00:00+08:00', expired: false },
  { id: 4, match_score: 95, created_at: '2026-09-01T10:00:00+08:00', expired: true },
  { id: 5, match_score: null, created_at: null, expired: false },
]

test('posted time orders every job, including expired rows', () => {
  const ids = sortJobs(jobs, { key: 'found', dir: 'desc' }).map((job) => job.id)
  assert.deepEqual(ids, [2, 3, 1, 4, 5])
  const asc = sortJobs(jobs, { key: 'found', dir: 'asc' }).map((job) => job.id)
  assert.deepEqual(asc, [4, 1, 3, 2, 5])
})

test('card clock uses posted_at ahead of created_at', () => {
  const rows = [
    { id: 1, created_at: '2026-10-26T17:20:00+08:00', posted_at: '2026-10-02T09:00:00+08:00' },
    { id: 2, created_at: '2026-10-26T17:18:00+08:00', posted_at: '2026-10-26T10:00:00+08:00' },
  ]
  assert.deepEqual(
    sortJobs(rows, { key: 'found', dir: 'desc' }).map((job) => job.id),
    [2, 1],
  )
})

test('found period keeps created_at days in Hong Kong and drops blanks', () => {
  const ranged = filterJobsByFoundPeriod(jobs, { from: '2026-10-02', to: '2026-10-03' })
  assert.deepEqual(ranged.map((job) => job.id), [2, 3])
  const swapped = filterJobsByFoundPeriod(jobs, { from: '2026-10-03', to: '2026-10-01' })
  assert.deepEqual(swapped.map((job) => job.id), [1, 2, 3])
  assert.equal(filterJobsByFoundPeriod(jobs, { from: '', to: '' }).length, jobs.length)
})

test('score desc and asc keep missing scores and expired rows at the end', () => {
  assert.deepEqual(
    sortJobs(jobs, { key: 'score', dir: 'desc' }).map((job) => job.id),
    [2, 3, 1, 5, 4],
  )
  assert.deepEqual(
    sortJobs(jobs, { key: 'score', dir: 'asc' }).map((job) => job.id),
    [1, 3, 2, 5, 4],
  )
})
