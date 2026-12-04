/** The Wrapped currently on show; the player tab appears in December and January. */
export const WRAPPED_YEAR = 2026

export const isWrappedSeason = (date = new Date()) =>
  (date.getFullYear() === WRAPPED_YEAR && date.getMonth() === 11) ||
  (date.getFullYear() === WRAPPED_YEAR + 1 && date.getMonth() === 0)
