import { currentLanguage } from './dictionary'

const minute = 60_000
const hour = 60 * minute

/** Mitternacht am Tag des Zeitpunkts, in der Zeitzone des Geräts. */
function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

/** Wie lange ein Zeitpunkt her ist, in der gewählten Sprache: „vor 5 Minuten“,
 *  „gestern“, „vor 3 Monaten“. Vor heute zählen Kalendertage, damit „gestern“
 *  auch wirklich gestern war. */
export function relativeTime(timestamp: string) {
  const date = new Date(timestamp)
  const now = new Date()
  const format = new Intl.RelativeTimeFormat(currentLanguage.value, { numeric: 'auto' })

  // Gerundet, weil Tage bei der Zeitumstellung 23 oder 25 Stunden haben.
  const days = Math.round((startOfDay(now).getTime() - startOfDay(date).getTime()) / (24 * hour))
  if (days >= 365) return format.format(-Math.floor(days / 365), 'year')
  if (days >= 30) return format.format(-Math.floor(days / 30.5) || -1, 'month')
  if (days >= 7) return format.format(-Math.floor(days / 7), 'week')
  if (days >= 1) return format.format(-days, 'day')

  // Nie in der Zukunft, falls die Uhr des Geräts nachgeht.
  const elapsed = Math.max(0, now.getTime() - date.getTime())
  if (elapsed >= hour) return format.format(-Math.floor(elapsed / hour), 'hour')
  if (elapsed >= minute) return format.format(-Math.floor(elapsed / minute), 'minute')
  return format.format(0, 'second')
}
