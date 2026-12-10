import type { FigureAsset } from '../types/project'

/** Prefix public assets with Vite base (required on GitHub Pages under /project-kabuto/). */
export function assetUrl(path: string) {
  const base = import.meta.env.BASE_URL || '/'
  const normalized = path.replace(/^\//, '')
  return `${base}${normalized}`
}

/**
 * Decorative STL transform table. STL units are millimeters; the scene uses meters (scale 0.001).
 * Each part is either mounted flush to the dome surface (az = degrees from front toward the
 * helmet's right, t = 0 lower wall → 1 crown) or placed freely (crescent stands proud on a holder).
 * Placements are presentation choices: actual mounted positions are NOT confirmed by a photo.
 */
export interface StlPart {
  id: 'crescent' | 'emblem' | 'crown_ridge' | 'crown_tile' | 'side_flare' | 'neck_lame'
  sourceFile: string
  label: string
  role: string
  physicalCount: 1
  dimsMm: readonly [number, number, number]
  render: string
  mount:
    | { kind: 'surface'; az: number; t: number; spin?: number }
    | { kind: 'free'; position: [number, number, number]; rotation: [number, number, number] }
  explodeDir: [number, number, number]
}

export const STL_PARTS: StlPart[] = [
  {
    id: 'crescent',
    sourceFile: 'crescent.stl',
    label: 'Crescent crest',
    role: 'Maedate-inspired front crest',
    physicalCount: 1,
    dimsMm: [96, 78, 3.6],
    render: assetUrl('assets/renders/crescent.png'),
    mount: { kind: 'free', position: [0, 0.112, 0.101], rotation: [-0.2, 0, 0] },
    explodeDir: [0, 0.6, 1],
  },
  {
    id: 'emblem',
    sourceFile: 'emblem.stl',
    label: 'Braxton “B” medallion',
    role: 'Personalized feature (H4)',
    physicalCount: 1,
    dimsMm: [48, 48, 4.3],
    render: assetUrl('assets/renders/emblem.png'),
    mount: { kind: 'surface', az: 0, t: 0.16 },
    explodeDir: [0, -0.1, 1],
  },
  {
    id: 'crown_ridge',
    sourceFile: 'crown_ridge.stl',
    label: 'Crown ridge',
    role: 'Suji-inspired crown rib',
    physicalCount: 1,
    dimsMm: [19, 88, 2.4],
    render: assetUrl('assets/renders/crown_ridge.png'),
    mount: { kind: 'surface', az: 0, t: 0.999 },
    explodeDir: [0, 1, 0],
  },
  {
    id: 'crown_tile',
    sourceFile: 'crown_tile.stl',
    label: 'Crown tile',
    role: 'Rear crown ornament',
    physicalCount: 1,
    dimsMm: [35, 44, 2.4],
    render: assetUrl('assets/renders/crown_tile.png'),
    mount: { kind: 'surface', az: 205, t: 0.66 },
    explodeDir: [-1, 0.75, -0.35],
  },
  {
    id: 'side_flare',
    sourceFile: 'side_flare.stl',
    label: 'Side flare',
    role: 'Fukigaeshi-evoking side accent',
    physicalCount: 1,
    dimsMm: [80, 40, 2.6],
    render: assetUrl('assets/renders/side_flare.png'),
    mount: { kind: 'surface', az: 90, t: 0.33 },
    explodeDir: [1, 0.1, 0],
  },
  {
    id: 'neck_lame',
    sourceFile: 'neck_lame.stl',
    label: 'Neck plate (print)',
    role: 'Single shikoro-style plate',
    physicalCount: 1,
    dimsMm: [92, 39, 2.4],
    render: assetUrl('assets/renders/neck_lame.png'),
    mount: { kind: 'surface', az: 180, t: 0.13 },
    explodeDir: [0, -0.2, -1],
  },
]

export const figures = {

  bowlSide: {
    src: assetUrl('assets/evidence/bowl-side.jpg'),
    alt: 'Stainless mixing bowl upside down on a desk with a tape measure held level with its top',
    caption: 'Original bowl, side view with tape (≈4.5–5 in tall). Photographed before the red wrap and cardboard stripes.',
    status: 'observed',
    kind: 'photo',
  },
  bowlOverhead: {
    src: assetUrl('assets/evidence/bowl-overhead.jpg'),
    alt: 'Overhead view of the stainless bowl with a tape measure across the rim reading about 8 and three-quarter inches',
    caption: 'Original bowl, overhead with tape across the rim (≈8.75 in ≈ 222 mm).',
    status: 'observed',
    kind: 'photo',
  },
  bowlRim: {
    src: assetUrl('assets/evidence/bowl-rim.jpg'),
    alt: 'Close-up of the rolled stainless rim of the bowl with a tape measure',
    caption: 'Rolled rim detail. Wall thickness and alloy cannot be read from a photo.',
    status: 'observed',
    kind: 'photo',
  },
  printSheet: {
    src: assetUrl('assets/evidence/printed-components.jpg'),
    alt: 'CAD render sheet of the six decorative parts with originally proposed quantities',
    caption: 'CAD render sheet from the print request. Quantities shown were proposed; one of each was printed, in red.',
    status: 'designed',
    kind: 'cad-render',
  },
  allParts: {
    src: assetUrl('assets/renders/ALL_PRINT_PARTS.png'),
    alt: 'CAD preview of all six decorative print parts',
    caption: 'All six STL parts — CAD preview. Render colors are not the red print color.',
    status: 'designed',
    kind: 'cad-render',
  },
  printRequestEmail: {
    src: assetUrl('assets/evidence/print-request-email.png'),
    alt: 'Email from Krish Sharma to Mr. Dalton on Nov 30 with the Braxton_Kabuto print-file ZIP attached',
    caption: 'Print request emailed to Mr. Dalton on Nov 30, with the STL ZIP attached.',
    status: 'observed',
    kind: 'document',
  },
  materialsOrder: {
    src: assetUrl('assets/evidence/amazon-order.png'),
    alt: 'Amazon delivery summary: gold rhinestone stickers, black PU fabric leather, and a mini hot glue gun',
    caption: 'Materials order delivered: rhinestones, black PU leather, mini hot glue gun.',
    status: 'observed',
    kind: 'document',
  },
  conceptTraditional: {
    src: assetUrl('assets/concepts/Traditional_Kabuto_Concept_Assembly.png'),
    alt: 'OpenSCAD concept of a dark kabuto with gold crescent, B emblem, and layered neck guard',
    caption: 'Concept CAD — ornate kabuto direction. Not a photograph; not the built helmet.',
    status: 'designed',
    kind: 'concept-cad',
  },
  conceptEarly: {
    src: assetUrl('assets/concepts/Early_Engineering_CAD_Concept.png'),
    alt: 'Early OpenSCAD concept of a dark dome with gold crescent and medallion',
    caption: 'Early engineering CAD concept. Not print-approved.',
    status: 'designed',
    kind: 'concept-cad',
  },
  conceptOverlay: {
    src: assetUrl('assets/concepts/Removable_Overlay_Concept.png'),
    alt: 'Diagram of metal bowl, fabric hood, crown tiles, crest and neck plates as an adjustable decorative assembly',
    caption: 'Removable-overlay concept: ornaments attach to a hood fitted to the real bowl by hand.',
    status: 'designed',
    kind: 'concept-cad',
  },
  conceptRigid: {
    src: assetUrl('assets/concepts/Prototype_Rigid_Shell_Not_Print_Approved.png'),
    alt: 'Earlier rigid printed shell concept',
    caption: 'Rigid-shell concept — never measured to fit and not approved for printing.',
    status: 'designed',
    kind: 'concept-cad',
  },
  dImpulse: {
    src: assetUrl('assets/diagrams/02_Impulse_Equal_Area_Force_Curves.png'),
    alt: 'Two force-time curves with equal area but different peaks',
    caption: 'Equal impulse, different peak force. Conceptual — not measured helmet data.',
    status: 'illustrative',
    kind: 'diagram',
  },
  dEnergy: {
    src: assetUrl('assets/diagrams/03_Work_Energy_Pathways.png'),
    alt: 'Diagram of qualitative energy pathways during a collision',
    caption: 'Qualitative energy pathways during a collision.',
    status: 'illustrative',
    kind: 'diagram',
  },
  dInterfaces: {
    src: assetUrl('assets/diagrams/04_Layered_Interfaces_Failure_Modes.png'),
    alt: 'Stacked layers: PLA ornament, adhesive, red paper, metal bowl, with possible failure modes',
    caption: 'Multi-material interfaces — what can fail first? Conceptual section.',
    status: 'illustrative',
    kind: 'diagram',
  },
  dBuckling: {
    src: assetUrl('assets/diagrams/05_Local_Buckling_Concept.png'),
    alt: 'Illustrative local denting profile of a thin dome',
    caption: 'Local denting concept. Illustrative, not FEA.',
    status: 'illustrative',
    kind: 'diagram',
  },
  dGeometry: {
    src: assetUrl('assets/diagrams/01_Bowl_Geometry_Annotated.png'),
    alt: 'Annotated bowl profile with estimated rim diameter and height',
    caption: 'Reference geometry using estimated rim 222 mm and height 114–127 mm. Not to scale.',
    status: 'estimated',
    kind: 'diagram',
  },
  dUnknowns: {
    src: assetUrl('assets/diagrams/06_Unknowns_and_Uncertainty.png'),
    alt: 'Grid of known and unknown engineering inputs',
    caption: 'Known vs unknown inputs: measured ≠ estimated ≠ assumed ≠ validated.',
    status: 'illustrative',
    kind: 'diagram',
  },
  dWorkflow: {
    src: assetUrl('assets/diagrams/07_Teacher_Test_Workflow.png'),
    alt: 'Four-step workflow: approve, document, conduct, analyze',
    caption: 'Teacher-led test workflow. Results pending.',
    status: 'pending-test',
    kind: 'diagram',
  },
} satisfies Record<string, FigureAsset>

export type FigureKey = keyof typeof figures

export const MISSING_ASSETS = [
  'Current build photos showing the red wrap, cardboard stripes, and mounted prints',
  'Closer photos of the three cardboard neck plates (optional)',
  'Original Package A presentation ZIP (prior speaker notes) — not found on this machine',
  'Teacher-approved demonstration media and observations',
] as const

export function stlUrl(filename: string) {
  return assetUrl(`assets/models/${filename}`)
}
