import { Slide } from '../components/Slide'
import { STL_PARTS } from '../config/assetManifest'
import { usePresentationStore } from '../store/presentationStore'

export function Anatomy() {
  const isolated = usePresentationStore((s) => s.isolatedPart)
  const setIsolated = usePresentationStore((s) => s.setIsolatedPart)

  return (
    <Slide id="04-anatomy">
      <div className="chips" role="group" aria-label="Show a part on the laptop">
        {STL_PARTS.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className={`chip ${isolated === p.id ? 'on' : ''}`}
            onClick={() => setIsolated(isolated === p.id ? null : p.id)}
            aria-pressed={isolated === p.id}
          >
            <span>{String(i + 1).padStart(2, '0')}</span>
            {p.label}
          </button>
        ))}
      </div>
    </Slide>
  )
}
