import { existsSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const required = [
  'public/assets/models/crown_tile.stl',
  'public/assets/models/crown_ridge.stl',
  'public/assets/models/crescent.stl',
  'public/assets/models/emblem.stl',
  'public/assets/models/side_flare.stl',
  'public/assets/models/neck_lame.stl',
]

const missing = required.filter((p) => !existsSync(join(root, p)))
if (missing.length) {
  console.error('Missing required STL assets:')
  for (const m of missing) console.error(` - ${m}`)
  process.exit(1)
}

console.log('Asset validation OK — six decorative STLs present.')
console.warn(
  'Note: Package A (prior presentation + bowl photos) and live build photos are optional / pending.',
)
