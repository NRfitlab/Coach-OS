import { exercise, CROUCH, RELAX, STAND, TOES_UP, step } from '../engine/kit'

const on = { foot: [1.4, 6.2], h: 4.6, yaw: 6, heel: 0 } as const, low = { foot: [1.4, 0], yaw: 6, heel: 0 } as const

export default exercise({
  name: 'Box jump',
  label: 'Saut sur box',
  main: ['quadriceps', 'fessiers'],
  help: ['mollets'],
  start: { ...STAND, z: -0.6, legs: low },
  rest: 0.7,
  steps: [{ to: { ...CROUCH, z: -0.6, legs: low }, in: 0.5, effort: 0.6 }, { to: { ...TOES_UP, z: 1, tilt: 10, legs: { foot: [1.4, 0], yaw: 6, heel: 50 } }, in: 0.26, ease: 'push' }, { to: { y: 13, z: 3.6, tilt: 26, legs: { foot: [1.4, 4.4], h: 7, yaw: 6, heel: 22 }, arms: { up: 115, plane: 6, bend: 14 } }, in: 0.32, ease: 'land', effort: 0.7 }, { to: { y: 11.2, z: 5.2, tilt: 42, legs: on, arms: { up: 90, plane: 6, bend: 16 } }, in: 0.22, hold: 0.25, ease: 'push', effort: 0.9 }, { to: { y: 13.9, z: 5.7, tilt: 1, legs: on, arms: RELAX }, in: 0.6, hold: 0.5, effort: 0.5 }, { to: { y: 12.6, z: 4.4, tilt: 14, legL: on, legR: { foot: [1.4, 2.4], h: 5, yaw: 6, heel: 10 }, arms: { up: 18, plane: 40, bend: 16 } }, in: 0.45, ease: 'push', effort: 0.3 }, { to: { y: 9.2, z: 1.6, tilt: 20, legL: on, legR: { foot: [1.4, 0], yaw: 6, heel: 20 }, arms: { up: 24, plane: 40, bend: 16 } }, in: 0.5, ease: 'land', effort: 0.3 }, { to: { y: 9.1, z: 0.5, tilt: 14, legL: { foot: [1.4, 2.4], h: 4.9, yaw: 6, heel: 10 }, legR: low, arms: { up: 16, plane: 50, bend: 15 } }, in: 0.4, ease: 'push', effort: 0.2 }, { in: 0.45, ease: 'land', effort: 0.2 }],
  props: step(4.6, 6.4, { w: 5.4, d: 4.6 }),
  view: { az: 66 },
})
