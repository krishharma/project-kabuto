export type EvidenceStatus =
  | 'observed'
  | 'estimated'
  | 'designed'
  | 'planned'
  | 'illustrative'
  | 'pending-test'

export type SceneId =
  | '01-reveal'
  | '03-heritage'
  | '04-anatomy'
  | '04b-build'
  | '05-evidence'
  | '07-impulse'
  | '08-energy'
  | '09-loadpath'
  | '10-uncertainty'
  | '12-conclusion'

export type AppMode = 'guided' | 'explore'

export type Layout = 'hero' | 'left' | 'right' | 'wide' | 'center'

export interface CameraPose {
  /** Azimuth in degrees, measured from the helmet front (+Z) toward its right side (+X). */
  az: number
  /** Elevation in degrees above the horizontal. */
  el: number
  dist: number
  targetY: number
  /** Horizontal framing offset as a fraction of viewport width; positive pushes the helmet right. */
  shift: number
  /** Orbit target X/Z in metres (defaults to the helmet axis). */
  tx?: number
  tz?: number
}

export interface HelmetState {
  finish: 'steel' | 'wrapped'
  concept: boolean
  section: boolean
  systems: boolean
  idle: boolean
}

export interface SceneMeta {
  id: SceneId
  index: number
  title: string
  shortTitle: string
  kicker: string
  claim?: string
  durationMin: number
  rubric: string[]
  layout: Layout
  camera: CameraPose
  helmet: HelmetState
}

export interface HotspotContent {
  id: string
  label: string
  term?: string
  status: EvidenceStatus
  body: string
  caption?: string
  camera: Pick<CameraPose, 'az' | 'el' | 'dist' | 'targetY'>
  anchor: [number, number, number]
}

export interface PresenterNotes {
  narration: string
  cue?: string
  anticipatedQuestion?: string
  transition?: string
  caveats: string[]
  durationSec: number
}

export interface FigureAsset {
  src: string
  alt: string
  caption: string
  status: EvidenceStatus
  kind: 'photo' | 'cad-render' | 'concept-cad' | 'diagram' | 'document'
}
