import { create } from 'zustand'
import { STL_PARTS } from '../config/assetManifest'
import { LAST_BUILD_STEP } from '../config/buildSteps'
import { guidedSceneIds, scenes } from '../config/scenes'
import type { AppMode, FigureAsset, SceneId } from '../types/project'

/** Continuous scroll position in "scene units" (0 = first scene, 1 = second, …). Read every frame by the 3D rig. */
export const scrollState = { progress: 0 }

export type ViewMode = 'scene' | 'asbuilt' | 'concept'

interface PresentationState {
  sceneId: SceneId
  scrollRequest: { id: SceneId; token: number } | null
  mode: AppMode
  viewMode: ViewMode
  explode: number
  isolatedPart: string | null
  activeHotspot: string | null
  presenterOpen: boolean
  menuOpen: boolean
  helpOpen: boolean
  reducedMotion: boolean
  lightbox: FigureAsset | null
  geometry: { forceN: number; areaCm2: number; rimSupported: boolean }
  impulseMs: number
  energy: { forceN: number; dMm: number }
  buildStep: number

  setActiveScene: (id: SceneId) => void
  goTo: (id: SceneId) => void
  next: () => void
  prev: () => void
  goFirst: () => void
  goLast: () => void
  setMode: (mode: AppMode) => void
  setViewMode: (v: ViewMode) => void
  setExplode: (v: number) => void
  setIsolatedPart: (id: string | null) => void
  setActiveHotspot: (id: string | null) => void
  togglePresenter: () => void
  setMenuOpen: (v: boolean) => void
  setHelpOpen: (v: boolean) => void
  setReducedMotion: (v: boolean) => void
  openFigure: (f: FigureAsset | null) => void
  setGeometry: (g: Partial<PresentationState['geometry']>) => void
  setImpulseMs: (ms: number) => void
  setEnergy: (e: Partial<PresentationState['energy']>) => void
  setBuildStep: (n: number) => void
  resetView: () => void
}

const BUILD_SCENE: SceneId = '04b-build'
const CAD_SCENE: SceneId = '04-anatomy'
const LAST_PART = STL_PARTS.length - 1

function stepFrom(current: SceneId, ids: SceneId[], dir: 1 | -1): SceneId {
  const all = scenes.map((s) => s.id)
  const idx = all.indexOf(current)
  if (dir === 1) return ids.find((id) => all.indexOf(id) > idx) ?? current
  return [...ids].reverse().find((id) => all.indexOf(id) < idx) ?? ids[0]
}

export const usePresentationStore = create<PresentationState>((set, get) => ({
  sceneId: '01-reveal',
  scrollRequest: null,
  mode: 'guided',
  viewMode: 'scene',
  explode: 55,
  isolatedPart: null,
  activeHotspot: null,
  presenterOpen: false,
  menuOpen: false,
  helpOpen: false,
  reducedMotion: false,
  lightbox: null,
  geometry: { forceN: 100, areaCm2: 6, rimSupported: true },
  impulseMs: 40,
  energy: { forceN: 40, dMm: 20 },
  buildStep: 0,

  setActiveScene: (id) => {
    const prevId = get().sceneId
    if (id === prevId) return
    set({ sceneId: id, activeHotspot: null, isolatedPart: null, viewMode: 'scene' })
    if (id === CAD_SCENE) {
      const order = scenes.map((s) => s.id)
      const fromLater = order.indexOf(prevId) > order.indexOf(id)
      set({ isolatedPart: STL_PARTS[fromLater ? LAST_PART : 0].id })
    }
    if (id === BUILD_SCENE) {
      const order = scenes.map((s) => s.id)
      set({ buildStep: order.indexOf(prevId) > order.indexOf(id) ? LAST_BUILD_STEP : 0 })
    }
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#/scene/${id}`)
    }
  },
  goTo: (id) => set({ scrollRequest: { id, token: Date.now() } }),
  next: () => {
    const { sceneId, buildStep, isolatedPart } = get()
    if (sceneId === BUILD_SCENE && buildStep < LAST_BUILD_STEP) return set({ buildStep: buildStep + 1 })
    if (sceneId === CAD_SCENE) {
      const i = STL_PARTS.findIndex((p) => p.id === isolatedPart)
      const nextIndex = i < 0 ? 0 : i + 1
      if (nextIndex <= LAST_PART) return set({ isolatedPart: STL_PARTS[nextIndex].id })
    }
    const id = stepFrom(sceneId, guidedSceneIds, 1)
    get().goTo(id)
  },
  prev: () => {
    const { sceneId, buildStep, isolatedPart } = get()
    if (sceneId === BUILD_SCENE && buildStep > 0) return set({ buildStep: buildStep - 1 })
    if (sceneId === CAD_SCENE) {
      const i = STL_PARTS.findIndex((p) => p.id === isolatedPart)
      if (i > 0) return set({ isolatedPart: STL_PARTS[i - 1].id })
    }
    const id = stepFrom(sceneId, guidedSceneIds, -1)
    get().goTo(id)
  },
  goFirst: () => get().goTo(guidedSceneIds[0]),
  goLast: () => get().goTo(guidedSceneIds[guidedSceneIds.length - 1]),
  setMode: (mode) => set({ mode }),
  setViewMode: (v) => set({ viewMode: v }),
  setExplode: (v) => set({ explode: Math.min(100, Math.max(0, v)) }),
  setIsolatedPart: (id) => set({ isolatedPart: id }),
  setActiveHotspot: (id) => set({ activeHotspot: id }),
  togglePresenter: () => set({ presenterOpen: !get().presenterOpen }),
  setMenuOpen: (v) => set({ menuOpen: v }),
  setHelpOpen: (v) => set({ helpOpen: v }),
  setReducedMotion: (v) => set({ reducedMotion: v }),
  openFigure: (f) => set({ lightbox: f }),
  setGeometry: (g) => set({ geometry: { ...get().geometry, ...g } }),
  setImpulseMs: (ms) => set({ impulseMs: ms }),
  setEnergy: (e) => set({ energy: { ...get().energy, ...e } }),
  setBuildStep: (n) => set({ buildStep: n }),
  resetView: () =>
    set({ explode: 55, isolatedPart: null, activeHotspot: null, viewMode: 'scene', mode: 'guided' }),
}))

export function sceneFromHash(): SceneId | null {
  if (typeof window === 'undefined') return null
  const m = window.location.hash.match(/#\/scene\/([a-z0-9-]+)/i)
  if (!m) return null
  const id = m[1] as SceneId
  return scenes.some((s) => s.id === id) ? id : null
}
