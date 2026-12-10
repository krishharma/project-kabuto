import type { EvidenceStatus } from '../types/project'

export const BUILD_STEPS: { t: string; d: string; status: EvidenceStatus }[] = [
  {
    t: 'A steel mixing bowl',
    d: 'I took a mixing bowl from our kitchen and put a tape measure across the rim. It came out about 222 mm wide. That bowl is the whole shell.',
    status: 'estimated',
  },
  {
    t: 'Drawing the ornaments',
    d: 'I opened OpenSCAD to a blank file and drew each piece myself: the crescent, the B, the flare, and the rest.',
    status: 'designed',
  },
  {
    t: 'Printing them',
    d: 'On Nov 30 I emailed Mr. Dalton the STL zip and asked him to print them. He ran one red PLA copy of each part.',
    status: 'observed',
  },
  {
    t: 'Red wrap',
    d: 'I covered the steel in shiny red gift wrap so it would read like lacquer from a few feet away. It is just wrap.',
    status: 'observed',
  },
  {
    t: 'Cardboard stripes',
    d: 'I cut cardboard strips and glued them from the rim up toward the crown, to fake the raised ribs you see on a real kabuto.',
    status: 'observed',
  },
  {
    t: 'Ornaments on',
    d: 'I put the printed pieces where the CAD said they should go and tied them through the small holes.',
    status: 'designed',
  },
  {
    t: 'Cardboard neck plates',
    d: 'At the back I stacked three cardboard cutouts so it looks a little like a neck guard.',
    status: 'observed',
  },
]

export const LAST_BUILD_STEP = BUILD_STEPS.length - 1
