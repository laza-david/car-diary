import { describe, expect, it } from 'vitest'
import { calculateTrackedDistanceKm } from './trackedDistance'

describe('calculateTrackedDistanceKm', () => {
  it('returns highest minus lowest reading', () => {
    expect(calculateTrackedDistanceKm([60000, 62000, 61000])).toBe(2000)
  })

  it('ignores missing readings', () => {
    expect(calculateTrackedDistanceKm([null, 1000, null, 1500])).toBe(500)
  })

  it('returns null when the distance cannot be determined', () => {
    expect(calculateTrackedDistanceKm([])).toBeNull()
    expect(calculateTrackedDistanceKm([5000])).toBeNull()
    expect(calculateTrackedDistanceKm([5000, 5000])).toBeNull()
  })
})