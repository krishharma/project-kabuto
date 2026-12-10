import type { ImpulseResult, PulseSample, PulseShape } from './types'
import { msToSeconds } from './units'

const SAMPLE_COUNT = 120

function integrateTrapezoid(samples: PulseSample[]): number {
  let area = 0
  for (let i = 1; i < samples.length; i++) {
    const dt = samples[i].t - samples[i - 1].t
    area += 0.5 * (samples[i].F + samples[i - 1].F) * dt
  }
  return area
}

function rectangularSamples(J: number, deltaT: number): PulseSample[] {
  const F = J / deltaT
  const samples: PulseSample[] = []
  for (let i = 0; i <= SAMPLE_COUNT; i++) {
    const u = i / SAMPLE_COUNT
    const t = u * deltaT
    // Flat pulse interior; endpoints at full height for rectangular average clarity
    samples.push({ t, F })
  }
  return samples
}

function triangularSamples(J: number, deltaT: number): PulseSample[] {
  const Fpeak = (2 * J) / deltaT
  const samples: PulseSample[] = []
  for (let i = 0; i <= SAMPLE_COUNT; i++) {
    const u = i / SAMPLE_COUNT
    const t = u * deltaT
    const F = u <= 0.5 ? Fpeak * (u / 0.5) : Fpeak * (1 - (u - 0.5) / 0.5)
    samples.push({ t, F })
  }
  return samples
}

/** Raised-cosine-like smooth pulse normalized so ∫F dt = J. */
function smoothSamples(J: number, deltaT: number): PulseSample[] {
  const raw: PulseSample[] = []
  for (let i = 0; i <= SAMPLE_COUNT; i++) {
    const u = i / SAMPLE_COUNT
    const t = u * deltaT
    const shape = 0.5 * (1 - Math.cos(2 * Math.PI * u))
    raw.push({ t, F: shape })
  }
  const rawArea = integrateTrapezoid(raw)
  const scale = rawArea === 0 ? 0 : J / rawArea
  return raw.map((s) => ({ t: s.t, F: s.F * scale }))
}

export function buildPulse(
  J: number,
  deltaTMs: number,
  shape: PulseShape,
): ImpulseResult {
  if (!(J > 0) || !Number.isFinite(J)) {
    throw new Error('Impulse J must be positive and finite')
  }
  const deltaT = msToSeconds(deltaTMs)
  let samples: PulseSample[]
  switch (shape) {
    case 'rectangular':
      samples = rectangularSamples(J, deltaT)
      break
    case 'triangular':
      samples = triangularSamples(J, deltaT)
      break
    case 'smooth':
      samples = smoothSamples(J, deltaT)
      break
    default:
      throw new Error(`Unknown pulse shape: ${shape}`)
  }

  const area = integrateTrapezoid(samples)
  const Favg = J / deltaT
  const Fpeak = Math.max(...samples.map((s) => s.F))

  return { J, deltaT, Favg, Fpeak, samples, area }
}

export function rectangularPeak(J: number, deltaTMs: number): number {
  return J / msToSeconds(deltaTMs)
}

export function triangularPeak(J: number, deltaTMs: number): number {
  return (2 * J) / msToSeconds(deltaTMs)
}
