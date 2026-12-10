import { useEffect, type RefObject } from 'react'
import { STL_PARTS } from '../config/assetManifest'
import { LAST_BUILD_STEP } from '../config/buildSteps'
import { scenes } from '../config/scenes'
import { sceneFromHash, scrollState, usePresentationStore } from '../store/presentationStore'

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

/** Maps the scroller position to a continuous scene progress and the active scene. */
export function useScrollProgress(scroller: RefObject<HTMLElement | null>) {
  const setActiveScene = usePresentationStore((s) => s.setActiveScene)
  const scrollRequest = usePresentationStore((s) => s.scrollRequest)
  const reducedMotion = usePresentationStore((s) => s.reducedMotion)

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    let frame = 0

    const update = () => {
      frame = 0
      const sections = Array.from(el.querySelectorAll<HTMLElement>('[data-scene]'))
      const y = el.scrollTop
      let progress = 0
      for (let i = 0; i < sections.length; i++) {
        const top = sections[i].offsetTop
        const nextTop = i + 1 < sections.length ? sections[i + 1].offsetTop : top + sections[i].offsetHeight
        if (y >= top && y < nextTop) {
          progress = i + (y - top) / Math.max(1, nextTop - top)
          break
        }
        if (y >= nextTop) progress = i + 1
      }
      progress = Math.min(progress, sections.length - 1)
      scrollState.progress = progress
      document.documentElement.style.setProperty('--scroll-p', progress.toFixed(4))
      const idx = Math.round(progress)
      setActiveScene(scenes[idx].id)
      sections.forEach((s, i) => s.classList.toggle('is-active', i === idx))
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    const fromHash = sceneFromHash()
    if (fromHash) {
      const target = el.querySelector<HTMLElement>(`[data-scene="${fromHash}"]`)
      if (target) el.scrollTop = target.offsetTop
    }
    update()

    return () => {
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [scroller, setActiveScene])

  useEffect(() => {
    if (!scrollRequest || !scroller.current) return
    const target = scroller.current.querySelector<HTMLElement>(`[data-scene="${scrollRequest.id}"]`)
    target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
  }, [scrollRequest, scroller, reducedMotion])
}

const WHEEL_THRESHOLD = 30
const WHEEL_QUIET_MS = 220

/** Whether the current slide still has a step in this direction. `apply` performs it. */
function sequenceStep(dir: number, apply: boolean): boolean | null {
  const st = usePresentationStore.getState()
  if (st.sceneId === '04b-build') {
    const can = dir > 0 ? st.buildStep < LAST_BUILD_STEP : st.buildStep > 0
    if (can && apply) st.setBuildStep(st.buildStep + dir)
    return can
  }
  if (st.sceneId === '04-anatomy') {
    const i = STL_PARTS.findIndex((p) => p.id === st.isolatedPart)
    const can = dir > 0 ? i < STL_PARTS.length - 1 : i > 0
    if (can && apply) st.setIsolatedPart(STL_PARTS[i + dir].id)
    return can
  }
  return null
}

/** On the build and CAD slides, scrolling steps through the sequence before leaving the slide. */
export function useBuildStepWheel(scroller: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    let acc = 0
    let locked = false
    let lastWheel = 0

    const onWheel = (e: WheelEvent) => {
      const st = usePresentationStore.getState()
      const now = performance.now()
      const quiet = now - lastWheel > WHEEL_QUIET_MS
      lastWheel = now
      if (quiet) {
        locked = false
        acc = 0
      }
      if (e.ctrlKey || (st.sceneId !== '04b-build' && st.sceneId !== '04-anatomy')) return
      const section = el.querySelector<HTMLElement>(`[data-scene="${st.sceneId}"]`)
      if (!section || Math.abs(el.scrollTop - section.offsetTop) > 8) return

      const dir = Math.sign(e.deltaY)
      const canStep = sequenceStep(dir, false)
      if (canStep === null) return
      if (!canStep && !locked) return
      e.preventDefault()
      if (locked || !canStep) return
      acc += e.deltaY
      if (Math.abs(acc) < WHEEL_THRESHOLD) return
      sequenceStep(dir, true)
      locked = true
      acc = 0
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [scroller])
}

export function useKeyboardNavigation() {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const st = usePresentationStore.getState()
      if (e.metaKey || e.ctrlKey || e.altKey) return

      if (e.key === 'Escape') {
        if (st.lightbox) return st.openFigure(null)
        if (st.menuOpen) return st.setMenuOpen(false)
        if (st.helpOpen) return st.setHelpOpen(false)
        if (st.activeHotspot) return st.setActiveHotspot(null)
        return
      }
      if (isEditableTarget(e.target)) return
      if (st.lightbox || st.menuOpen || st.helpOpen) return

      const onButton = e.target instanceof HTMLButtonElement
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
          e.preventDefault()
          st.next()
          break
        case ' ':
          if (onButton) return
          e.preventDefault()
          if (e.shiftKey) st.prev()
          else st.next()
          break
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault()
          st.prev()
          break
        case 'Home':
          e.preventDefault()
          st.goFirst()
          break
        case 'End':
          e.preventDefault()
          st.goLast()
          break
        default: {
          const k = e.key.toLowerCase()
          if (k === 'p') st.togglePresenter()
          else if (k === 'm') st.setMenuOpen(true)
          else if (k === 'r') st.resetView()
          else if (k === '?' || k === 'h') st.setHelpOpen(true)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
