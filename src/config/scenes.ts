import type { HelmetState, SceneMeta } from '../types/project'

const wrapped: HelmetState = {
  finish: 'wrapped',
  concept: false,
  section: false,
  systems: false,
  idle: false,
}

export const scenes: SceneMeta[] = [
  {
    id: '01-reveal',
    index: 1,
    title: 'Project Kabuto',
    shortTitle: 'Reveal',
    kicker: 'AP Physics C: Mechanics',
    durationMin: 0.8,
    rubric: ['H1'],
    layout: 'hero',
    camera: { az: 30, el: 9, dist: 0.6, targetY: 0.155, shift: 0.24 },
    helmet: { ...wrapped, idle: true },
  },
  {
    id: '03-heritage',
    index: 2,
    title: 'Design Choices and Inspiration',
    shortTitle: 'Heritage',
    kicker: '',
    durationMin: 1.0,
    rubric: ['H1', 'H4', 'P2'],
    layout: 'right',
    camera: { az: 32, el: 13, dist: 0.6, targetY: 0.16, shift: -0.24 },
    helmet: wrapped,
  },
  {
    id: '04-anatomy',
    index: 3,
    title: 'Six parts I drew myself',
    shortTitle: 'CAD',
    kicker: '',
    claim: 'OpenSCAD, then one red PLA print of each.',
    durationMin: 1.0,
    rubric: ['H1', 'H2', 'H4'],
    layout: 'left',
    camera: { az: 4, el: 11, dist: 0.78, targetY: 0.12, shift: 0.2, tx: 0.95, tz: -0.05 },
    helmet: wrapped,
  },
  {
    id: '04b-build',
    index: 4,
    title: '',
    shortTitle: 'Build',
    kicker: 'How I built it',
    durationMin: 1.2,
    rubric: ['H2', 'H6', 'P1'],
    layout: 'left',
    camera: { az: 30, el: 14, dist: 0.95, targetY: 0.2, shift: 0.22 },
    helmet: wrapped,
  },
  {
    id: '05-evidence',
    index: 5,
    title: 'Proof I built it',
    shortTitle: 'Proof',
    kicker: '',
    durationMin: 0.9,
    rubric: ['H2', 'H3', 'H6', 'P1'],
    layout: 'center',
    camera: { az: 18, el: 12, dist: 1.5, targetY: 0.2, shift: 0 },
    helmet: wrapped,
  },
  {
    id: '07-impulse',
    index: 6,
    title: 'Impulse: managing impact force',
    shortTitle: 'Impulse',
    kicker: 'Physics 1',
    durationMin: 0.9,
    rubric: ['H5', 'P3'],
    layout: 'center',
    camera: { az: 28, el: 12, dist: 0.85, targetY: 0.18, shift: 0 },
    helmet: wrapped,
  },
  {
    id: '08-energy',
    index: 7,
    title: 'Work & energy: managing collision energy',
    shortTitle: 'Energy',
    kicker: 'Physics 2',

    durationMin: 0.9,
    rubric: ['H5', 'P3'],
    layout: 'center',
    camera: { az: -22, el: 12, dist: 0.85, targetY: 0.18, shift: 0 },
    helmet: wrapped,
  },
  {
    id: '09-loadpath',
    index: 8,
    title: 'How I tried to spread a hit',
    shortTitle: 'Load path',
    kicker: '',
    durationMin: 1.0,
    rubric: ['H5', 'P3', 'D1', 'D2'],
    layout: 'left',
    camera: { az: 18, el: 22, dist: 0.95, targetY: 0.22, shift: 0.18 },
    helmet: wrapped,
  },


  {
    id: '10-uncertainty',
    index: 9,
    title: 'Limitations',
    shortTitle: 'Limits',
    kicker: 'What I can’t claim',
    durationMin: 0.8,
    rubric: ['H5', 'P4'],
    layout: 'wide',
    camera: { az: 18, el: 14, dist: 1.05, targetY: 0.18, shift: 0 },
    helmet: wrapped,
  },


  {
    id: '12-conclusion',
    index: 10,
    title: 'End',
    shortTitle: 'Close',
    kicker: 'That’s it',
    durationMin: 0.8,
    rubric: ['P4'],
    layout: 'center',
    camera: { az: 155, el: 8, dist: 1.05, targetY: 0.12, shift: 0 },
    helmet: { ...wrapped, idle: true },
  },
]

export const guidedSceneIds = scenes.map((s) => s.id)

export function sceneIndexOf(id: string) {
  return scenes.findIndex((s) => s.id === id)
}
