import { exercise, CHEST_DOWN, HANDS_DOWN, HANDS_PLANK, dumbbells } from '../engine/kit'
import type { Pose } from '../engine/types'

const down = (p: Pose, x = 2.1): Pose => ({ ...p, y: (p.y ?? 0) + 0.45, arms: { hand: [x, 0.62, 4.2], elbow: [0.6, 0.2, -1], thumb: 'fwd' } })

export default exercise({
  name: 'Devil press',
  label: 'Devil press',
  main: ['quadriceps', 'fessiers', 'deltoides', 'abdominaux'],
  help: [],
  start: down(HANDS_DOWN),
  rest: 0.2,
  steps: [{ to: down(HANDS_PLANK), in: 0.4, ease: 'land', effort: 0.7 }, { to: down({ ...CHEST_DOWN, y: 1.3 }, 2.6), in: 0.5, effort: 0.7 }, { to: down(HANDS_PLANK), in: 0.45 }, { to: down(HANDS_DOWN), in: 0.4 }, { to: { y: 7.7, z: -1.6, tilt: 62, legs: { foot: [2.8, 0], yaw: 12, heel: 0 }, arms: { hand: [0.75, 4.4, 1.7], elbow: [1, 0, -0.4], thumb: 'fwd' } }, in: 0.55, effort: 0.6 }, { to: { y: 9.4, z: -0.4, tilt: 0, legs: { foot: [2.8, 0], yaw: 12, heel: 8 }, arms: { hand: [2, 12.8, 4.2], elbow: [1, 0, -0.6], thumb: [0, 1, 0.2] } }, in: 0.4, ease: 'push' }, { to: { y: 9.25, z: -0.5, tilt: 0, legs: { foot: [2.8, 0], yaw: 12, heel: 0 }, arms: { reach: [2.2, 0.4], thumb: [0, 0.2, -1] } }, in: 0.4, hold: 0.6, ease: 'land' }, { to: { y: 8.6, z: -0.8, tilt: 18, legs: { foot: [2.8, 0], yaw: 12, heel: 0 }, arms: { hand: [2.7, 10.5, 5.2], elbow: [0.6, -1, 0], thumb: [0, 1, 0.2] } }, in: 0.6, effort: 0.4 }, { in: 0.7, effort: 0.3 }],
  grip: 1,
  props: dumbbells(),
  view: { az: 62 },
})
