/**
 * Live open/closed status for the Plan-a-Visit section.
 * Windows mirror CONTACT.hours in content/site.js and the
 * openingHoursSpecification in index.html — keep all three in sync.
 */

export const SERVICE_WINDOWS = [
  { key: 'lunch', label: 'Lunch', start: '12:00', end: '15:00' },
  { key: 'dinner', label: 'Dinner', start: '18:00', end: '22:30' },
]

function minutesOf(clock) {
  const [h, m] = clock.split(':').map(Number)
  return h * 60 + m
}

/**
 * @param {Date} now instant to evaluate (defaults to now)
 * @param {string} timeZone restaurant timezone (Addis Ababa)
 * @returns {{ state: 'open'|'between'|'closed', window: object|null,
 *             message: string, detail: string }}
 */
export function getOpenStatus(now = new Date(), timeZone = 'Africa/Addis_Ababa') {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now)
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0)
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0)
  const nowMin = hour * 60 + minute

  for (const w of SERVICE_WINDOWS) {
    if (nowMin >= minutesOf(w.start) && nowMin < minutesOf(w.end)) {
      return {
        state: 'open',
        window: w,
        message: `Open now · ${w.label} until ${w.end}`,
        detail: `${w.label} ${w.start}–${w.end} today`,
      }
    }
  }

  const next = SERVICE_WINDOWS.find((w) => nowMin < minutesOf(w.start))
  const first = SERVICE_WINDOWS[0]
  if (next) {
    const between = nowMin >= minutesOf(first.end)
    return {
      state: between ? 'between' : 'closed',
      window: next,
      message: between
        ? `Between sittings · ${next.label} from ${next.start}`
        : `Opens today at ${next.start}`,
      detail: `${next.label} ${next.start}–${next.end} today`,
    }
  }

  return {
    state: 'closed',
    window: first,
    message: `Closed · Opens tomorrow at ${first.start}`,
    detail: `${first.label} ${first.start}–${first.end} tomorrow`,
  }
}
