import type { TimelineEntry } from './timeline'

export type TimelineEntryType = TimelineEntry['type']

export type TimelineFilters = {
  query: string
  // An empty list means "all types"
  types: TimelineEntryType[]
  // null means "all years"
  year: number | null
}

// Lower case without diacritics, so "Pojištění" matches "pojisteni"
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

// Keeps the entries that match the type, the year and all words of the search query.
// getSearchText tells what text of an entry should be searchable.
export function filterTimeline(
  entries: TimelineEntry[],
  filters: TimelineFilters,
  getSearchText: (entry: TimelineEntry) => string,
): TimelineEntry[] {
  const words = normalizeText(filters.query).split(/\s+/).filter(Boolean)

  return entries.filter((entry) => {
    if (filters.types.length > 0 && !filters.types.includes(entry.type)) return false
    if (filters.year !== null && Number(entry.date.slice(0, 4)) !== filters.year) return false
    if (words.length === 0) return true

    const text = normalizeText(getSearchText(entry))
    return words.every((word) => text.includes(word))
  })
}