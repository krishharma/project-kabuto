import { figures, type FigureKey } from '../config/assetManifest'
import { usePresentationStore } from '../store/presentationStore'
import { StatusLabel } from './StatusLabel'

const KIND_LABEL = {
  photo: 'Photo',
  'cad-render': 'CAD render',
  'concept-cad': 'Concept CAD',
  diagram: 'Diagram',
  document: 'Document',
} as const

export function Figure({
  id,
  size = 'md',
  showCaption = true,
}: {
  id: FigureKey
  size?: 'sm' | 'md' | 'lg'
  showCaption?: boolean
}) {
  const f = figures[id]
  const open = usePresentationStore((s) => s.openFigure)
  return (
    <figure className={`figure figure-${size} kind-${f.kind}`}>
      <button type="button" className="figure-media" onClick={() => open(f)} aria-label={`Enlarge: ${f.caption}`}>
        <img src={f.src} alt={f.alt} loading="lazy" />
        <span className="figure-kind">{KIND_LABEL[f.kind]}</span>
      </button>
      {showCaption && (
        <figcaption>
          <StatusLabel status={f.status} />
          <span>{f.caption}</span>
        </figcaption>
      )}
    </figure>
  )
}
