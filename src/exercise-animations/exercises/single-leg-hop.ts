import { exercise } from '../engine/kit'
import type { Pose } from '../engine/types'

const free: Pose = { z: -0.2, tilt: 6, legR: { hip: 28, bend: 84, abd: 0, point: 20 }, arms: { up: 20, plane: 30, bend: 60 } }

export default exercise({
  name: 'Single-leg hop',
  label: 'Saut sur une jambe',
  main: ['mollets', 'quadriceps'],
  help: ['fessiers'],
  start: { ...free, y: 8.5, tilt: 18, legL: { foot: [0.5, 0], yaw: 4, heel: 4 } },
  rest: 0.12,
  steps: [{ to: { ...free, y: 9.9, legL: { foot: [0.5, 0], yaw: 4, heel: 44 }, arms: { up: 44, plane: 16, bend: 60 } }, in: 0.22, ease: 'push' }, { to: { ...free, y: 11.3, legL: { foot: [0.5, 0], h: 1.4, yaw: 4, heel: 46 }, arms: { up: 50, plane: 16, bend: 60 } }, in: 0.22, ease: 'land', effort: 0.6 }, { to: { ...free, y: 9.8, legL: { foot: [0.5, 0], yaw: 4, heel: 40 } }, in: 0.22, ease: 'push', effort: 0.5 }, { in: 0.24, ease: 'land', effort: 0.9 }],
})
