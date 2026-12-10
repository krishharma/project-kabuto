import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { scenes } from '../config/scenes'
import type { EvidenceStatus, SceneId } from '../types/project'
import { StatusLabel } from './StatusLabel'

const MIN_ZOOM = 0.7

/** Shrinks a card (via CSS zoom) so its full content fits the slide without inner scrolling. */
function useFitToHeight(ref: React.RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const el = ref.current
    const parent = el?.parentElement
    if (!el || !parent) return
    let raf = 0
    const fit = () => {
      el.style.zoom = '1'
      el.style.maxHeight = 'none'
      const avail = parent.clientHeight
      const need = el.offsetHeight
      const z = need > avail ? Math.max(MIN_ZOOM, avail / need) : 1
      el.style.zoom = String(z)
      el.style.maxHeight = `${avail / z}px`
    }
    const schedule = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(fit)
    }
    fit()
    document.fonts?.ready.then(schedule)
    const ro = new ResizeObserver(schedule)
    ro.observe(parent)
    const mo = new MutationObserver(schedule)
    mo.observe(el, { childList: true, subtree: true })
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      mo.disconnect()
    }
  }, [ref])
}

export function Slide({
  id,
  children,
  aside,
  cardClass = '',
  status,
}: {
  id: SceneId
  children: ReactNode
  aside?: ReactNode
  cardClass?: string
  status?: EvidenceStatus
}) {
  const s = scenes.find((x) => x.id === id)!
  const cardRef = useRef<HTMLDivElement>(null)
  useFitToHeight(cardRef)
  return (
    <section data-scene={id} className={`slide layout-${s.layout}`} aria-labelledby={`t-${id}`}>
      <div className="slide-inner">
        <div ref={cardRef} className={`card ${cardClass}`}>
          <div className="kicker">
            <span className="kicker-n">{String(s.index).padStart(2, '0')}</span>
            <span className="kicker-rule" aria-hidden />
            {s.kicker ? <span>{s.kicker}</span> : null}
            {status && <span className="kicker-status"><StatusLabel status={status} /></span>}
          </div>
          {s.title ? (
            <h2 id={`t-${id}`} className="title">
              {s.title}
            </h2>
          ) : (
            <h2 id={`t-${id}`} className="sr-only">
              {s.shortTitle}
            </h2>
          )}
          {s.claim && <p className="claim">{s.claim}</p>}
          {children}
        </div>
        {aside}
      </div>
    </section>
  )
}
