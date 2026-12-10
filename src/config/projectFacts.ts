import type { EvidenceStatus } from '../types/project'

export const projectFacts = {
  title: 'PROJECT KABUTO',
  subtitle: 'The Mechanics of Impact — Form, Impulse, and Uncertainty',
  descriptor: 'AP Physics C: Mechanics | Original student engineering exhibit',
  version: '1.0 — 8 December 2026',
  studentCourse: 'AP Physics C: Mechanics',
  subject: 'Samurai-inspired ornamental helmet for Principal Braxton',
  audience: 'AP Physics C instructor, classmates, coding agent',

  bowl: {
    outerRimDiameter: {
      value: 8.75,
      unit: 'in' as const,
      mmApprox: 222,
      status: 'estimated' as EvidenceStatus,
      note: 'Student tape approximation; not precision metrology.',
    },
    height: {
      min: 4.5,
      max: 5.0,
      unit: 'in' as const,
      mmMin: 114,
      mmMax: 127,
      status: 'estimated' as EvidenceStatus,
      note: 'Uncertain interval from student report.',
    },
    metalGrade: null as string | null,
    thicknessMm: null as number | null,
    shapeScanAvailable: false,
    compositionNote:
      'Looks stainless in photos; grade and thickness unconfirmed.',
  },

  existingPhysicalPrintCount: {
    crown_tile: 1,
    crown_ridge: 1,
    crescent: 1,
    emblem: 1,
    side_flare: 1,
    neck_lame: 1,
  },

  physicalStatus: {
    redCovering: 'observed-by-student-report',
    stripes: 'observed-by-student-report',
    printedParts: 'observed-by-student-report',
    mountedPositions: 'unconfirmed',
    neckArmor: 'observed-cardboard-rear-plates',
    braxtonFit: 'not-verified',
    madeFromScratchWithBowl: 'open-instructor-question',
    demonstration: 'pending',
    protectivePerformance: 'unverified',
  },

  openQuestions: [
    'Does a manufactured metal bowl plus original CAD decoration and assembly meet “made from scratch”? Instructor confirmation required.',
    'Wearable-in-principle / Braxton scale is not yet verified by an approved non-wear method.',
    'Actual mounted positions and adhesive strategy for printed pieces are not confirmed by a new image.',
  ],

  safety: {
    classroomPrototype: true,
    certifiedProtection: false,
    humanHeadTesting: false,
    disclaimer:
      'Classroom prototype. Not certified protective equipment. Household metal bowl, adhesive, foam, and printed decorative parts are not proven protective.',
  },
} as const

export const STATUS_LEGEND: Record<
  EvidenceStatus,
  { label: string; description: string }
> = {
  observed: {
    label: 'OBSERVED',
    description: 'Supported by student photo or confirmed report',
  },
  estimated: {
    label: 'ESTIMATED',
    description: 'Approximate student measurement',
  },
  designed: {
    label: 'DESIGNED',
    description: 'CAD artifact exists; may not be assembled',
  },
  planned: {
    label: 'PLANNED',
    description: 'Not yet fabricated or confirmed',
  },
  illustrative: {
    label: 'ILLUSTRATIVE',
    description: 'Mathematical or conceptual model only',
  },
  'pending-test': {
    label: 'PENDING TEST',
    description: 'Experimental observations not yet available',
  },
}
