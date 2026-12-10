export type ProofItem = {
  id: 'design' | 'files' | 'request' | 'materials' | 'photos'
  n: string
  title: string
  tag: string
  /** One-line subtitle in the slide's list. */
  sub: string
  label: string
  caption: string
  status: 'designed' | 'observed'
}

export const PROOF_ITEMS: ProofItem[] = [
  { id: 'design', sub: '22 lines of my own code', label: 'My OpenSCAD design', n: 'i', title: 'OpenSCAD design', tag: 'Original code', caption: 'My OpenSCAD source and renders of my own designs.', status: 'designed' },
  { id: 'files', sub: 'One red print of each', label: 'Six print files', n: 'ii', title: 'Print files', tag: 'Six STLs', caption: 'Six watertight STLs, each with a SHA-256 fingerprint.', status: 'designed' },
  { id: 'request', sub: 'Sent to Mr. Dalton, Nov 30', label: 'Print request', n: 'iii', title: 'Print request', tag: 'Sent Nov 30', caption: 'Files emailed to Mr. Dalton for printing, Nov 30.', status: 'observed' },
  { id: 'materials', sub: 'Delivered for the build', label: 'Materials ordered', n: 'iv', title: 'Materials', tag: 'Delivered', caption: 'Rhinestones, black PU leather and a mini hot glue gun.', status: 'observed' },
  { id: 'photos', sub: 'The bowl, tape-measured', label: 'Real photos', n: 'v', title: 'Real photos', tag: 'Tape-measured', caption: 'The steel bowl, photographed with a tape measure.', status: 'observed' },
]
