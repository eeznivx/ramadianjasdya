const BIRTH_YEAR = 2002
const BIRTH_MONTH = 11
const BIRTH_DAY = 30
const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000

/** 30 November, 00:00 Asia/Jakarta. Jakarta stays on UTC+7 with no DST. */
export function jakartaBirthdayMs(year: number) {
  return Date.UTC(year, BIRTH_MONTH - 1, BIRTH_DAY) - JAKARTA_OFFSET_MS
}

function jakartaYear(now: number) {
  return new Date(now + JAKARTA_OFFSET_MS).getUTCFullYear()
}

/**
 * Completed birthday years plus the fraction of the current birthday year.
 * The year length is the real span between this Jakarta birthday and the next,
 * so leap days are included instead of a fixed 365.25-day year.
 */
export function ageYears(now = Date.now()) {
  let year = jakartaYear(now)
  if (now < jakartaBirthdayMs(year)) year -= 1

  const start = jakartaBirthdayMs(year)
  const end = jakartaBirthdayMs(year + 1)
  return year - BIRTH_YEAR + (now - start) / (end - start)
}

export function formatAge(now = Date.now()) {
  return ageYears(now).toFixed(10)
}
