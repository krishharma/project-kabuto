import { approxMmFromInches, inchesToMm } from './units'

export function bowlRimMm(inches = 8.75) {
  return {
    exactConversion: inchesToMm(inches),
    reportedApprox: approxMmFromInches(inches),
    status: 'estimated' as const,
  }
}

export function bowlHeightMm(minIn = 4.5, maxIn = 5.0) {
  return {
    minMm: approxMmFromInches(minIn),
    maxMm: approxMmFromInches(maxIn),
    status: 'estimated' as const,
  }
}

/** Nominal average pressure p = F / A — not a measured contact map. */
export function nominalPressure(F: number, areaM2: number): number {
  if (!(areaM2 > 0) || !Number.isFinite(F) || !Number.isFinite(areaM2)) {
    throw new Error('Force must be finite and area must be positive')
  }
  return F / areaM2
}
