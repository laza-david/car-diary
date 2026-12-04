// Converts text typed by the user (comma or dot as decimal separator) to a number.
// Returns null when the text is empty, not a number, or not greater than zero.
export function parsePositiveNumber(text: string): number | null {
  const value = Number(text.trim().replace(',', '.'))
  return Number.isFinite(value) && value > 0 ? value : null
}