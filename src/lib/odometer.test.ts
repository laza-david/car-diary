import { describe, expect, it } from 'vitest'
import { getCurrentOdometerKm } from './odometer'

describe('getCurrentOdometerKm', () => {
  it('returns the highest reading', () => {
    expect(getCurrentOdometerKm([1000, 52000, 30000])).toBe(52000)
  })

  it('ignores missing readings', () => {
    expect(getCurrentOdometerKm([null, 1200, null])).toBe(1200)
  })

  it('returns null when there are no readings', () => {
    expect(getCurrentOdometerKm([])).toBeNull()
    expect(getCurrentOdometerKm([null])).toBeNull()
  })
})