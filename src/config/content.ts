import type { HotspotContent, PresenterNotes, SceneId } from '../types/project'

export const thesis =
  'How can geometry, materials, and time change the outcome of an impact — and what can we actually prove about a homemade design?'

/** Anchors are helmet-local meters (rim at y = 0, front = +Z). */
export const hotspots: HotspotContent[] = [
  {
    id: 'crescent',
    label: 'Crescent crest',
    term: 'maedate',
    status: 'designed',
    body: 'Lots of real kabuto had a big front crest, the maedate, so you could tell who was who on a battlefield. Mine is a red PLA crescent. It’s the part you notice from the back of the room, and it does nothing in a hit.',
    caption: 'Aesthetic inspiration, not historical replica',
    camera: { az: 12, el: 16, dist: 0.5, targetY: 0.22 },
    anchor: [0.03, 0.142, 0.1],
  },
  {
    id: 'crown',
    label: 'Cardboard stripes',
    term: 'suji-bachi',
    status: 'observed',
    body: 'Suji-bachi bowls were riveted together from plates, which left raised ribs. I faked the ribs with cardboard strips glued over the wrap. They look the part. They don’t hold anything together.',
    caption: 'Decorative patterning, not structural ribs',
    camera: { az: 35, el: 48, dist: 0.55, targetY: 0.22 },
    anchor: [0, 0.128, 0.0],
  },
  {
    id: 'flare',
    label: 'Side flare',
    term: 'fukigaeshi',
    status: 'designed',
    body: 'Fukigaeshi are the wings that fold back beside the face. I printed one flare for the right side. The foam pair is still only in the plan.',
    caption: 'Evocation, not literal reconstruction',
    camera: { az: 78, el: 10, dist: 0.5, targetY: 0.19 },
    anchor: [0.108, 0.07, 0.0],
  },
  {
    id: 'neck',
    label: 'Neck guard',
    term: 'shikoro',
    status: 'observed',
    body: 'Real shikoro wrap the neck. Mine is three cardboard plates stacked at the back only — smaller, flatter, and just for the look. They are not padding.',
    caption: 'Cardboard cutouts at the rear — observed',
    camera: { az: 168, el: 4, dist: 0.58, targetY: 0.02 },
    anchor: [0.0, -0.04, -0.12],
  },
  {
    id: 'emblem',
    label: 'B medallion',
    term: 'personal mark',
    status: 'designed',
    body: 'The B is for Principal Braxton. It stands where a family crest would go, but I didn’t invent a family history for it. It’s just a B.',
    caption: 'Braxton-specific customization (H4)',
    camera: { az: 4, el: 4, dist: 0.42, targetY: 0.18 },
    anchor: [0.0, 0.04, 0.104],
  },
  {
    id: 'wrap',
    label: 'Red covering',
    status: 'observed',
    body: 'Real helmets were lacquered. I wrapped the steel in shiny red gift sheet because it reads the same from a few feet away. It isn’t lacquer, and it isn’t reinforcement.',
    caption: 'Decorative wrap, not a protective layer',
    camera: { az: -42, el: 20, dist: 0.58, targetY: 0.2 },
    anchor: [-0.085, 0.085, 0.045],
  },
]

export type RubricState = 'addressed' | 'in-progress' | 'open' | 'pending'

export interface RubricItem {
  label: string
  code: string
  text: string
  state: RubricState
  answer: string
  scene: SceneId
}

export const rubric: { group: string; items: RubricItem[] }[] = [
  {
    group: 'Helmet',
    items: [
      {
        code: 'H1',
        label: 'Ornate samurai look',
        text: 'Looks like an ornate samurai helmet — crest, horns, face ornament, layered plates, cords, or other historic feature.',
        state: 'addressed',
        answer: 'Crescent crest, cardboard stripes, side flare, B medallion, three cardboard neck plates at the back.',
        scene: '03-heritage',
      },
      {
        code: 'H2',
        label: 'Made from scratch',
        text: 'Made from scratch; the design must be your own work.',
        state: 'open',
        answer: 'All six ornaments are original CAD. Whether a manufactured bowl core counts is an open question for the instructor.',
        scene: '04-anatomy',
      },
      {
        code: 'H3',
        label: 'Wearable, scaled to Braxton',
        text: 'Wearable in principle and scaled to fit Principal Braxton. Never tested on a head; not certified.',
        state: 'open',
        answer: 'Bowl ≈ 222 mm rim (estimated). Fit is not yet verified by an approved non-wear method.',
        scene: '05-evidence',
      },
      {
        code: 'H4',
        label: 'A Braxton-specific element',
        text: 'At least one element customized specifically for Principal Braxton.',
        state: 'addressed',
        answer: 'Printed “B” medallion.',
        scene: '03-heritage',
      },
      {
        code: 'H5',
        label: 'Construction & impact management',
        text: 'Thoughtful construction, stability, and a clear attempt to manage or redirect an impact.',
        state: 'in-progress',
        answer: 'Design intent: spread load through the continuous steel shell. Impulse and energy explain why. Untested.',
        scene: '09-loadpath',
      },
      {
        code: 'H6',
        label: 'Documented process',
        text: 'Document the process with photos, video, sketches, measurements, or diagrams.',
        state: 'in-progress',
        answer: 'Bowl photos, CAD iterations, STL files, diagrams. Current-build photos still needed.',
        scene: '05-evidence',
      },
    ],
  },
  {
    group: 'Presentation',
    items: [
      {
        code: 'P1',
        label: 'Building-process documentation',
        text: 'Show documentation of the building process.',
        state: 'in-progress',
        answer: 'Chronological evidence wall.',
        scene: '05-evidence',
      },
      {
        code: 'P2',
        label: 'Design choices & inspiration',
        text: 'Explain design choices and the inspiration for the ornamentation.',
        state: 'addressed',
        answer: 'Ornament-by-ornament mapping to kabuto conventions.',
        scene: '03-heritage',
      },
      {
        code: 'P3',
        label: 'Physics — at least two ideas',
        text: 'Explain the physics using at least two relevant ideas.',
        state: 'addressed',
        answer: 'Impulse and momentum, then work and energy. Both applied to the steel bowl; numbers are illustrative.',
        scene: '07-impulse',
      },
      {
        code: 'P4',
        label: 'One limitation, one improvement',
        text: 'Identify one limitation and one improvement with more time.',
        state: 'addressed',
        answer: 'Uncharacterized shell & interfaces → supervised, repeatable characterization.',
        scene: '10-uncertainty',
      },
    ],
  },
  {
    group: 'Demonstration',
    items: [
      {
        code: 'D1',
        label: 'Approved object under the helmet',
        text: 'Teacher-provided vegetable or approved object inside or beneath the protective structure.',
        state: 'pending',
        answer: 'Awaiting teacher setup.',
        scene: '09-loadpath',
      },
      {
        code: 'D2',
        label: 'Controlled, teacher-run impact',
        text: 'Teacher-approved, controlled, non-sharp impact on a stable surface. Teacher approves and handles the impact.',
        state: 'pending',
        answer: 'Method and results recorded only once they exist.',
        scene: '09-loadpath',
      },
    ],
  },
]

export const presenterNotes: Record<SceneId, PresenterNotes> = {
  '01-reveal': {
    narration:
      'This is a samurai-style helmet I built on a steel mixing bowl, with ornaments I drew in CAD. It looks tough. Whether it actually is tough is a separate question, and that is what the physics half of this is about.',
    cue: 'Let the model settle; state the thesis once.',
    anticipatedQuestion: 'Is this a scan of the real helmet?',
    transition: 'Start with what it looks like and why.',
    caveats: ['Illustrative digital model; impact performance unverified.'],
    durationSec: 50,
  },
  '03-heritage': {
    narration:
      'Every ornament copies something real kabuto had: the front crest, the ribbed bowl, the side wings, the neck guard. I copied the look with PLA, cardboard, and gift wrap, not the metalwork. The neck is three cardboard plates at the back — not a full wrap-around shikoro.',
    cue: 'Click through the pins in order; end on the B medallion.',
    anticipatedQuestion: 'Is the B a historical crest?',
    transition: 'Here is what was actually printed.',
    caveats: ['Do not invent a school crest or family history.', 'Neck guard is cardboard at the rear only.'],
    durationSec: 60,
  },
  '04-anatomy': {
    narration:
      'These are my six files, and there is one red print of each. A clean CAD file doesn’t mean the part fits or holds. The crown ridge is flat and the bowl is curved, so it can’t sit flush.',
    cue: 'Drag the explode slider; isolate the emblem.',
    anticipatedQuestion: 'Why only one of each if the print sheet lists more?',
    transition: 'Here is how I built it.',
    caveats: ['Physical count is one per STL type.', 'Mounted positions not confirmed by a photo.'],
    durationSec: 60,
  },
  '04b-build': {
    narration:
      'Bowl first, then the drawings, then the prints, then the wrap and the cardboard stripes, then the ornaments, then three cardboard plates stacked at the back for the neck.',
    cue: 'Step through with arrows or click a step to jump.',
    anticipatedQuestion: 'How do the ornaments attach?',
    transition: 'And here is the proof that I made it.',
    caveats: ['Ornament placement follows the CAD layout; not confirmed by a photo.', 'Neck is three rear cardboard plates, observed.'],
    durationSec: 70,
  },
  '05-evidence': {
    narration:
      'Here is the paper trail: the design, the six files, the email to Mr. Dalton asking him to print them, the Amazon order, and the bowl with a tape measure on it. I don’t have a photo of the finished helmet yet.',
    cue: 'Walk the gallery: CAD, the Nov 30 email, the materials order, then the tape photos. Click one to enlarge it.',
    anticipatedQuestion: 'Does the bowl meet made-from-scratch?',
    transition: 'First tool: impulse.',
    caveats: ['Open instructor question on the manufactured bowl core.'],
    durationSec: 55,
  },
  '07-impulse': {
    narration:
      'Impulse is the change in momentum from a force acting over time. In Physics C we write that as the integral of force over the collision. Average force is delta p over delta t. The chart shows the same made-up impulse with a short contact and a long one: longer contact, lower average force. My rounded metal bowl is the primary shell. If it moves or deforms in an approved demo, contact time can change. I cannot claim it reduces force until that is measured. Also remember: same impulse does not mean same peak force, only the same area under the curve.',
    cue: 'Point at the two equations, then the duration bullets, then the helmet note on average versus peak.',
    anticipatedQuestion: 'Are these helmet measurements?',
    transition: 'That is momentum. Where does the energy go?',
    caveats: [
      'Illustrative pulses only; no force sensor on the helmet.',
      'Average force is not peak force.',
    ],
    durationSec: 70,
  },

  '08-energy': {
    narration:
      'Work-energy theorem: kinetic energy changes when forces do work over a distance. A made-up 40 newtons over 20 millimeters removes 0.80 joules. On my bowl, energy may go into deformation, motion, sound, and heat. Not measured, and a dent is not protection.',
    cue: 'Show the two equations, the hypothetical example, then the helmet note.',
    anticipatedQuestion: 'What fraction does the bowl absorb?',
    transition: 'Here is how those two ideas shaped the build.',
    caveats: [
      'Hypothetical 40 N / 20 mm example only.',
      'No unsupported absorption percentages.',
    ],
    durationSec: 55,
  },


  '09-loadpath': {
    narration:
      'I chose a rounded metal bowl so a hit can spread across the shell instead of staying in one spot. The curve can move some of the load into the surrounding metal. The steel is stiff with little cushioning, so the force can still be large. That was the design goal. I have not tested whether less force reaches the object underneath.',
    cue: 'Walk the four bullets while pointing at the spread arrows on the bowl.',
    anticipatedQuestion: 'Does the cardboard neck absorb anything?',
    transition: 'And here is what I still cannot claim.',
    caveats: ['Untested. No absorption percentages. Design intent only.'],
    durationSec: 65,
  },


  '10-uncertainty': {
    narration:
      'Three gaps: neck plates untested for buckling or peel, mass and moment of inertia never measured, and adhesives have no shear data. One improvement: add cushioning under the bowl to lengthen contact time and stopping distance, which could lower the force sent through. Still never for a human head.',
    cue: 'Left pane: three limits. Right pane: cushioning under the bowl.',
    anticipatedQuestion: 'What is your main limitation?',
    transition: 'Let me close.',
    caveats: [
      'Untested neck structure. Unknown mass/MOI. Untested interfaces. Not for human impact use.',
    ],
    durationSec: 55,
  },



  '12-conclusion': {
    narration:
      'That’s the helmet. The Japanese line says you only find out by measuring, which is pretty much where I ended up.',
    cue: 'End on the prototype disclaimer.',
    anticipatedQuestion: 'What would you do with more time?',
    transition: 'Done.',
    caveats: ['Classroom prototype. Not certified protective equipment.'],
    durationSec: 50,
  },
}

export const primaryLimitation =
  'Uncharacterized shell, untested neck-plate stability, unknown assembly mass/MOI, and unverified adhesive interfaces — so no predictive impact or wearability claim is possible.'

export const primaryImprovement =
  'Measure steel thickness and modulus, weigh the assembly, then instructor-supervised repeatable drops including neck plates and bonds; keep decorative parts separate from any test shell. Never for human impact use.'
