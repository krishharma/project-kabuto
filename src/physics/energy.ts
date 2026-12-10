import type { WorkResult } from './types'

/** Constant opposing force over displacement: W = F · d (1D, selected sign). */
export function workConstantForce(F: number, d: number): WorkResult {
  if (!Number.isFinite(F) || !Number.isFinite(d)) {
    throw new Error('Force and displacement must be finite')
  }
  if (d < 0) {
    throw new Error('Displacement magnitude for this demo must be non-negative')
  }
  return { F, d, W: F * d }
}

/** Elastic spring energy U = ½ k x² */
export function springEnergy(k: number, x: number): number {
  if (!(k >= 0) || !Number.isFinite(k) || !Number.isFinite(x)) {
    throw new Error('Invalid spring parameters')
  }
  return 0.5 * k * x * x
}

/** Force from linear spring F = kx (magnitude). */
export function springForce(k: number, x: number): number {
  return k * Math.abs(x)
}

export const ENERGY_CHANNELS = [
  'Remaining kinetic energy',
  'Elastic energy',
  'Plastic deformation',
  'Thermal energy',
  'Sound',
  'Supporting fixture motion',
] as const
