import { figures, type FigureKey } from '../config/assetManifest'
import { projectFacts } from '../config/projectFacts'
import { Slide } from '../components/Slide'
import { usePresentationStore } from '../store/presentationStore'

const TILES: { id: FigureKey; doc?: boolean }[] = [
  { id: 'conceptTraditional' },
  { id: 'allParts' },
  { id: 'printRequestEmail', doc: true },
  { id: 'materialsOrder', doc: true },
  { id: 'bowlSide' },
  { id: 'bowlOverhead' },
]

export function Evidence() {
  const open = usePresentationStore((s) => s.openFigure)
  const rim = projectFacts.bowl.outerRimDiameter
  const h = projectFacts.bowl.height

  return (
    <Slide id="05-evidence" cardClass="card-gallery">
      <div className="proof-gallery">
        {TILES.map((tile) => {
          const f = figures[tile.id]
          return (
            <figure key={tile.id} className={tile.doc ? 'proof-tile doc' : 'proof-tile'}>
              <button type="button" onClick={() => open(f)} aria-label={`Enlarge: ${f.caption}`}>
                <img src={f.src} alt={f.alt} />
              </button>
            </figure>
          )
        })}
      </div>
      <div className="proof-measures">
        <span>Rim<b>≈{rim.mmApprox} mm</b></span>
        <span>Height<b>{h.mmMin}–{h.mmMax} mm</b></span>
      </div>
    </Slide>
  )
}
