import { buildPulse, rectangularPeak, triangularPeak } from './pulses'
import type { PulseShape } from './types'

/** Illustrative fixed impulse used in Scene 06. Not a helmet measurement. */
export const ILLUSTRATIVE_IMPULSE_NS = 2.0

export function averageForce(J: number, deltaTMs: number): number {
  return buildPulse(J, deltaTMs, 'rectangular').Favg
}

export function comparePeaks(J: number, deltaTMs: number) {
  return {
    rectangular: rectangularPeak(J, deltaTMs),
    triangular: triangularPeak(J, deltaTMs),
    ratio: triangularPeak(J, deltaTMs) / rectangularPeak(J, deltaTMs),
  }
}

export function pulseForUi(J: number, deltaTMs: number, shape: PulseShape) {
  return buildPulse(J, deltaTMs, shape)
}
