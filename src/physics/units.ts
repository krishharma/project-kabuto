export const INCH_TO_MM = 25.4

export function inchesToMm(inches: number): number {
  return inches * INCH_TO_MM
}

/** Report approximate mm from estimated inch measurement (no false precision). */
export function approxMmFromInches(inches: number): number {
  return Math.round(inchesToMm(inches))
}

export function msToSeconds(ms: number): number {
  if (!(ms > 0) || !Number.isFinite(ms)) {
    throw new Error('Duration must be a positive finite number of milliseconds')
  }
  return ms / 1000
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}
