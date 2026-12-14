/** Kanban / shelf order. Time sort matches the card clock (Asia/Hong_Kong). */

export const DEFAULT_JOB_SORT = { key: 'score', dir: 'desc' }

function parseTime(raw) {
  if (!raw) return null
  const t = Date.parse(raw)
  return Number.isFinite(t) ? t : null
}

/** Same instant as the clock on the job card: board posted_at, else Rex created_at. */
function timeValue(job) {
  return parseTime(job?.posted_at) ?? parseTime(job?.created_at)
}

function scoreValue(job) {
  if (job?.match_score == null || job.match_score === '') return null
  const value = Number(job.match_score)
  return Number.isFinite(value) ? value : null
}

function comparePresent(a, b, dir) {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1
  const diff = a - b
  return dir === 'asc' ? diff : -diff
}

export function compareJobs(a, b, sort = DEFAULT_JOB_SORT) {
  const key = sort?.key === 'found' ? 'found' : 'score'
  if (key !== 'found') {
    const expired = Number(!!a?.expired) - Number(!!b?.expired)
    if (expired) return expired
  }
  const dir = sort?.dir === 'asc' ? 'asc' : 'desc'
  const primary = key === 'found'
    ? comparePresent(timeValue(a), timeValue(b), dir)
    : comparePresent(scoreValue(a), scoreValue(b), dir)
  if (primary) return primary
  return (Number(b?.id) || 0) - (Number(a?.id) || 0)
}

export function sortJobs(jobs, sort = DEFAULT_JOB_SORT) {
  return [...(jobs || [])].sort((a, b) => compareJobs(a, b, sort))
}

export const EMPTY_FOUND_PERIOD = { from: '', to: '' }

export function foundPeriodActive(period) {
  return Boolean((period?.from || '').trim() || (period?.to || '').trim())
}

function hkDayBound(day, end) {
  const stamp = end ? `${day}T23:59:59.999+08:00` : `${day}T00:00:00+08:00`
  const value = Date.parse(stamp)
  return Number.isFinite(value) ? value : null
}

export function jobInFoundPeriod(job, period) {
  if (!foundPeriodActive(period)) return true
  const found = timeValue(job)
  if (found == null) return false
  let from = (period.from || '').trim()
  let to = (period.to || '').trim()
  if (from && to && from > to) {
    const swap = from
    from = to
    to = swap
  }
  if (from) {
    const start = hkDayBound(from, false)
    if (start != null && found < start) return false
  }
  if (to) {
    const end = hkDayBound(to, true)
    if (end != null && found > end) return false
  }
  return true
}

export function filterJobsByFoundPeriod(jobs, period) {
  if (!foundPeriodActive(period)) return [...(jobs || [])]
  return (jobs || []).filter((job) => jobInFoundPeriod(job, period))
}
