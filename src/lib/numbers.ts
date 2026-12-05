// Converts text typed by the user (comma or dot as decimal separator) to a number.
// Returns null when the text is empty, not a number, or not greater than zero.
export function parsePositiveNumber(text: string): number | null {
  const value = Number(text.trim().replace(',', '.'))
  return Number.isFinite(value) && value > 0 ? value : null
}

// Same idea, but an empty text is allowed (returns null) and zero is a valid value.
// Returns undefined when the text is filled in but is not a valid number.
export function parseOptionalNonNegativeNumber(text: string): number | null | undefined {
  const trimmed = text.trim().replace(',', '.')
  if (trimmed === '') return null
  const value = Number(trimmed)
  return Number.isFinite(value) && value >= 0 ? value : undefined
}