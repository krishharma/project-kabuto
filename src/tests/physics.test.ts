import { describe, expect, it } from 'vitest'
import { workConstantForce, springEnergy } from '../physics/energy'
import { comparePeaks, ILLUSTRATIVE_IMPULSE_NS } from '../physics/impulse'
import { buildPulse } from '../physics/pulses'
import { nominalPressure, bowlRimMm, bowlHeightMm } from '../physics/uncertainty'
import { approxMmFromInches, inchesToMm, msToSeconds } from '../physics/units'

describe('units', () => {
  it('converts inches to mm correctly', () => {
    expect(inchesToMm(8.75)).toBeCloseTo(222.25, 5)
    expect(approxMmFromInches(8.75)).toBe(222)
  })

  it('converts ms to seconds and rejects bad durations', () => {
    expect(msToSeconds(20)).toBeCloseTo(0.02, 10)
    expect(() => msToSeconds(0)).toThrow()
    expect(() => msToSeconds(-1)).toThrow()
  })
})

describe('impulse pulses', () => {
  it('keeps area ≈ J across durations for rectangular pulses', () => {
    for (const ms of [10, 20, 40, 100]) {
      const r = buildPulse(ILLUSTRATIVE_IMPULSE_NS, ms, 'rectangular')
      expect(r.area).toBeCloseTo(ILLUSTRATIVE_IMPULSE_NS, 3)
      expect(r.Favg).toBeCloseTo(ILLUSTRATIVE_IMPULSE_NS / (ms / 1000), 6)
    }
  })

  it('triangle peak is 2× rectangular for matched J and Δt', () => {
    const peaks = comparePeaks(2, 40)
    expect(peaks.ratio).toBeCloseTo(2, 8)
    expect(peaks.triangular).toBeCloseTo(2 * peaks.rectangular, 8)
  })

  it('smooth pulse area matches J after normalization', () => {
    const s = buildPulse(2, 50, 'smooth')
    expect(s.area).toBeCloseTo(2, 2)
    expect(Number.isFinite(s.Fpeak)).toBe(true)
    expect(s.Fpeak).toBeGreaterThan(0)
  })

  it('rejects non-positive impulse', () => {
    expect(() => buildPulse(0, 20, 'rectangular')).toThrow()
    expect(() => buildPulse(NaN, 20, 'rectangular')).toThrow()
  })
})

describe('energy', () => {
  it('work integral matches analytic Fd', () => {
    expect(workConstantForce(50, 0.02).W).toBeCloseTo(1, 10)
    expect(springEnergy(200, 0.05)).toBeCloseTo(0.25, 10)
  })
})

describe('geometry / bowl reporting', () => {
  it('reports approximate rim and height without false precision', () => {
    expect(bowlRimMm().reportedApprox).toBe(222)
    expect(bowlHeightMm().minMm).toBe(114)
    expect(bowlHeightMm().maxMm).toBe(127)
  })

  it('computes nominal pressure and rejects bad area', () => {
    expect(nominalPressure(100, 0.01)).toBeCloseTo(10000, 6)
    expect(() => nominalPressure(10, 0)).toThrow()
  })
})
