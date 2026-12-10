import { useEffect, useRef, useState } from 'react'
import { presenterNotes } from '../config/content'
import { STATUS_LEGEND } from '../config/projectFacts'
import { scenes } from '../config/scenes'
import { usePresentationStore } from '../store/presentationStore'
import type { EvidenceStatus } from '../types/project'
import { StatusLabel } from './StatusLabel'

export function Header() {
  const sceneId = usePresentationStore((s) => s.sceneId)
  const goFirst = usePresentationStore((s) => s.goFirst)
  const scene = scenes.find((s) => s.id === sceneId)!

  function toggleFullscreen() {
    if (!document.fullscreenElement) void document.documentElement.requestFullscreen().catch(() => undefined)
    else void document.exitFullscreen().catch(() => undefined)
  }

  return (
    <header className="topbar">
      <button type="button" className="mark" onClick={goFirst} aria-label="Back to the opening">
        <span className="mark-word">Project Kabuto</span>
      </button>
      <div className="topbar-scene" aria-live="polite">
        <span className="topbar-index">{String(scene.index).padStart(2, '0')}</span>
        <span className="topbar-title">{scene.shortTitle}</span>
      </div>
      <nav className="topbar-actions" aria-label="Presentation controls">
        <button type="button" className="tb quiet" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
          Full
        </button>
      </nav>
    </header>
  )
}

export function Footer() {
  const sceneId = usePresentationStore((s) => s.sceneId)
  const next = usePresentationStore((s) => s.next)
  const prev = usePresentationStore((s) => s.prev)
  const idx = scenes.findIndex((s) => s.id === sceneId)
  return (
    <footer className="footbar">
      <div className="footbar-nav">
        <button type="button" className="tb" onClick={prev} aria-label="Previous scene" disabled={idx === 0}>
          ←
        </button>
        <span className="footbar-count">
          {String(idx + 1).padStart(2, '0')} <i>/</i> {scenes.length}
        </span>
        <button type="button" className="tb tb-primary" onClick={next} aria-label="Next scene">
          →
        </button>
      </div>
    </footer>
  )
}

function Modal({ label, onClose, children, wide }: { label: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLElement>('button, [href]')?.focus()
    const trap = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !ref.current) return
      const items = ref.current.querySelectorAll<HTMLElement>('button, [href], input')
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', trap)
    return () => {
      window.removeEventListener('keydown', trap)
      prev?.focus()
    }
  }, [])
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div ref={ref} className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}

export function MenuModal() {
  const open = usePresentationStore((s) => s.menuOpen)
  const setOpen = usePresentationStore((s) => s.setMenuOpen)
  const goTo = usePresentationStore((s) => s.goTo)
  const sceneId = usePresentationStore((s) => s.sceneId)
  if (!open) return null
  return (
    <Modal label="Contents" onClose={() => setOpen(false)}>
      <div className="modal-head">
        <h2>Contents</h2>
        <button type="button" className="tb" onClick={() => setOpen(false)}>Close</button>
      </div>
      <ol className="toc">
        {scenes.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              className={s.id === sceneId ? 'on' : ''}
              onClick={() => {
                goTo(s.id)
                setOpen(false)
              }}
            >
              <span className="toc-n">{String(s.index).padStart(2, '0')}</span>
              <span className="toc-t">{s.title}</span>
              <span className="toc-r" />
            </button>
          </li>
        ))}
      </ol>
    </Modal>
  )
}

export function HelpModal() {
  const open = usePresentationStore((s) => s.helpOpen)
  const setOpen = usePresentationStore((s) => s.setHelpOpen)
  const reduced = usePresentationStore((s) => s.reducedMotion)
  const setReduced = usePresentationStore((s) => s.setReducedMotion)
  if (!open) return null
  return (
    <Modal label="Help" onClose={() => setOpen(false)}>
      <div className="modal-head">
        <h2>Controls</h2>
        <button type="button" className="tb" onClick={() => setOpen(false)}>Close</button>
      </div>
      <dl className="keys">
        <dt>Scroll · → · ↓ · Space · PgDn</dt><dd>Next slide</dd>
        <dt>← · ↑ · Shift+Space · PgUp</dt><dd>Previous slide</dd>
        <dt>Home / End</dt><dd>First / last</dd>
        <dt>P</dt><dd>Presenter notes</dd>
        <dt>M</dt><dd>Contents</dd>
        <dt>R</dt><dd>Reset the view</dd>
        <dt>Esc</dt><dd>Close / exit</dd>
      </dl>
      <p className="muted small">Focused sliders keep the arrow keys — they never change slides.</p>
      <label className="switch">
        <input type="checkbox" checked={reduced} onChange={(e) => setReduced(e.target.checked)} />
        <span>Reduce motion</span>
      </label>
      <h3>Evidence legend</h3>
      <ul className="legend">
        {(Object.keys(STATUS_LEGEND) as EvidenceStatus[]).map((k) => (
          <li key={k}>
            <StatusLabel status={k} /> {STATUS_LEGEND[k].description}
          </li>
        ))}
      </ul>
    </Modal>
  )
}

export function Lightbox() {
  const fig = usePresentationStore((s) => s.lightbox)
  const close = usePresentationStore((s) => s.openFigure)
  if (!fig) return null
  return (
    <Modal label={fig.caption} onClose={() => close(null)} wide>
      <div className="lightbox">
        <img src={fig.src} alt={fig.alt} />
        <div className="lightbox-meta">
          <StatusLabel status={fig.status} />
          <p>{fig.caption}</p>
          <button type="button" className="tb" onClick={() => close(null)}>Close</button>
        </div>
      </div>
    </Modal>
  )
}

export function PresenterPanel() {
  const open = usePresentationStore((s) => s.presenterOpen)
  const sceneId = usePresentationStore((s) => s.sceneId)
  const toggle = usePresentationStore((s) => s.togglePresenter)
  const [start, setStart] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (start === null) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [start])
  if (!open) return null
  const elapsed = start === null ? 0 : Math.floor((now - start) / 1000)
  const clock = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`
  const n = presenterNotes[sceneId]
  const scene = scenes.find((s) => s.id === sceneId)!
  return (
    <aside className="presenter" aria-label="Presenter notes">
      <div className="presenter-head">
        <span>
          {String(scene.index).padStart(2, '0')} · {scene.shortTitle} · ~{n.durationSec}s
        </span>
        <button
          type="button"
          className="tb"
          onClick={() => {
            setStart(start === null ? Date.now() : null)
            setNow(Date.now())
          }}
        >
          {start === null ? 'Start timer' : clock}
        </button>
        <button type="button" className="tb" onClick={toggle}>Hide</button>
      </div>
      <p className="presenter-say">“{n.narration}”</p>
      {n.cue && <p><b>Cue</b> {n.cue}</p>}
      {n.anticipatedQuestion && <p><b>Likely Q</b> {n.anticipatedQuestion}</p>}
      {n.transition && <p><b>Next</b> {n.transition}</p>}
      <ul>
        {n.caveats.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
    </aside>
  )
}
