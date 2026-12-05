export function formatNumber(value: number, digits: number): string {
  return value.toLocaleString('cs-CZ', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}


// "2026-01-15" becomes "15. 1. 2026"
export function formatDateString(date: string): string {
  return new Date(date).toLocaleDateString('cs-CZ', { timeZone: 'UTC' })
}

// Today's date in the local time zone, in the format used by <input type="date">
export function todayAsInputValue(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}