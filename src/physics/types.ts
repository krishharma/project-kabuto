export type PulseShape = 'rectangular' | 'triangular' | 'smooth'

export interface PulseSample {
  t: number
  F: number
}

export interface ImpulseResult {
  J: number
  deltaT: number
  Favg: number
  Fpeak: number
  samples: PulseSample[]
  area: number
}

export interface WorkResult {
  F: number
  d: number
  W: number
}
