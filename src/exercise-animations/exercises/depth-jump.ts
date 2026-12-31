import { exercise, IN_AIR, LANDING, RELAX, TOES_UP, step } from '../engine/kit'

const up = { foot: [1.3, -4.6], h: 3, yaw: 4, heel: 0 } as const

export default exercise({
  name: 'Depth jump',
  label: 'Saut en contrebas',
  main: ['quadriceps', 'mollets'],
  help: ['fessiers'],
  start: { y: 12.3, z: -5.2, tilt: 2, legs: up, arms: { up: 14, plane: 20, bend: 16 } },
  rest: 0.7,
  steps: [{ to: { y: 11.4, z: -1.8, tilt: 6, legL: { foot: [1.4, 0.2], h: 2, yaw: 4, heel: 24 }, legR: { foot: [1.4, -1.6], h: 2.4, yaw: 4, heel: 34 }, arms: { up: 20, plane: 40, bend: 20 } }, in: 0.55, effort: 0.3 }, { to: { y: 7.4, z: 0.3, tilt: 38, legs: { foot: [1.4, 1.4], yaw: 6, heel: 0 }, arms: { up: -30, plane: -10, bend: 14 } }, in: 0.34, ease: 'linear', effort: 1 }, { to: { ...TOES_UP, z: 1.4, legs: { foot: [1.4, 1.4], yaw: 6, heel: 46 } }, in: 0.24, ease: 'push' }, { to: { ...IN_AIR, y: 13.6, z: 1.6, legs: { foot: [1.4, 1.4], h: 3.5, yaw: 6, heel: 50 } }, in: 0.34, ease: 'land', effort: 0.7 }, { to: { ...TOES_UP, z: 1.4, legs: { foot: [1.4, 1.4], yaw: 6, heel: 46 }, arms: { up: 90, plane: 6, bend: 20 } }, in: 0.34, ease: 'push', effort: 0.5 }, { to: { ...LANDING, z: 0.4, legs: { foot: [1.4, 1.4], yaw: 6, heel: 0 } }, in: 0.24, hold: 0.3, ease: 'land', effort: 0.8 }, { to: { y: 9.3, z: 0.8, tilt: 1, legs: { foot: [1.4, 1.4], yaw: 6 }, arms: RELAX }, in: 0.6, hold: 0.2, effort: 0.2 }, { to: { y: 9, z: -1.6, tilt: 16, legL: { foot: [1.4, 1.4], yaw: 4, heel: 26 }, legR: { foot: [1.3, -4.6], h: 3, yaw: 4 }, arms: RELAX }, in: 0.8, effort: 0.3 }, { in: 0.9, effort: 0.3 }],
  props: step(3, -5.1, { w: 5, d: 4 }),
  view: { az: 66 },
})
