const TIME_ZONE = "Europe/Paris"
const MINUS = "−"

// Building an Intl formatter is slow and pages format thousands of values: keep one per set of options.
const numberFormat = useMemoize(
  (digits: number, fixed = false) =>
    new Intl.NumberFormat("fr-FR", { maximumFractionDigits: digits, minimumFractionDigits: fixed ? digits : 0 })
)
const dateFormat = useMemoize(
  (locale: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: TIME_ZONE, ...options })
)

export const formatNumber = (value: number, digits = 0) => numberFormat(digits).format(value).replace("-", MINUS)

export const formatKda = (value: number) => numberFormat(2, true).format(value)

export const formatSigned = (value: number, digits = 0) => (value > 0 ? "+" : "") + formatNumber(value, digits)

export const formatPercent = (value: number, digits = 0) => `${formatNumber(value, digits)}\u00a0%`

export const formatWinrate = (wins: number, losses: number) =>
  wins + losses ? formatPercent((wins / (wins + losses)) * 100) : "–"

export const plural = (count: number, word: string) => `${formatNumber(count)}\u00a0${word}${count > 1 ? "s" : ""}`

export const signClass = (value: number) => (value > 0 ? "text-win-text" : value < 0 ? "text-loss-text" : "text-muted")

export const formatDate = (
  date: string | number | Date,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" }
) => dateFormat("fr-FR", options).format(new Date(date))

/** Calendar day in Paris, as YYYY-MM-DD. */
export const dayKey = (date: string | number | Date) => dateFormat("sv-SE", {}).format(new Date(date))

export function timeAgo(date: string) {
  const minutes = Math.max(1, Math.round((Date.now() - Date.parse(date)) / 60_000))
  if (minutes < 60) return `il y a ${minutes} min`
  if (minutes < 1440) return `il y a ${Math.round(minutes / 60)} h`
  return `il y a ${Math.round(minutes / 1440)} j`
}

/** Article dates are written DD/MM/YYYY. */
export function parseArticleDate(date: string) {
  const [day, month, year] = date.split("/").map(Number)
  return new Date(Date.UTC(year, month - 1, day, 12))
}

export const formatArticleDate = (date: string) =>
  formatDate(parseArticleDate(date), { day: "numeric", month: "long", year: "numeric" })
