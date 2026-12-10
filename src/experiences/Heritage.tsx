import { Slide } from '../components/Slide'
import { hotspots } from '../config/content'
import { usePresentationStore } from '../store/presentationStore'

export function Heritage() {
  const active = usePresentationStore((s) => s.activeHotspot)
  const setActive = usePresentationStore((s) => s.setActiveHotspot)

  return (
    <Slide id="03-heritage">
      <ol className="ornaments">
        {hotspots.map((h, i) => (
          <li key={h.id}>
            <button
              type="button"
              className={`ornament ${active === h.id ? 'on' : ''}`}
              onClick={() => setActive(active === h.id ? null : h.id)}
              aria-expanded={active === h.id}
            >
              <span className="ornament-n">{i + 1}</span>
              <span className="ornament-name">
                {h.label}
                {h.term && <em>{h.term}</em>}
              </span>
            </button>
            {active === h.id && (
              <div className="ornament-body">
                <p>{h.body}</p>
              </div>
            )}
          </li>
        ))}
      </ol>
    </Slide>
  )
}
