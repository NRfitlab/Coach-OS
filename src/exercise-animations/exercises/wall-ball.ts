import { exercise, SQUAT, wall } from '../engine/kit'

const catching = { hand: ['chest', 0.95, 0.6, 2.8], elbow: [0.8, -1, 0.1], palm: [-1, 0, 0], fingers: [-0.1, 0.9, 0.4] } as const, up = { hand: [0.95, 20.6, 1.9], elbow: [1, -0.4, 0], palm: [-0.8, 0.5, 0.2], fingers: [0, 1, 0] } as const

export default exercise({
  name: 'Wall ball',
  label: 'Wall ball',
  main: ['quadriceps', 'deltoides'],
  help: ['fessiers', 'abdominaux'],
  start: { ...SQUAT, tilt: 2, z: -0.6, arms: catching },
  rest: 0.1,
  steps: [{ to: { y: 3.55, tilt: 22, z: -1.2, arms: catching }, in: 1.1, hold: 0.1 }, { to: { y: 8.9, z: -0.5, tilt: 4, legs: { heel: 6 }, arms: { ...catching, hand: ['chest', 0.95, 1.5, 3] } }, in: 0.45, via: true, ease: 'push' }, { to: { y: 9.9, z: -0.3, tilt: 0, legs: { heel: 32 }, arms: { ...up, flex: 6 } }, in: 0.26, via: true, ease: 'linear' }, { to: { y: 9.3, z: -0.5, tilt: 0, legs: { heel: 0 }, arms: { ...up, hand: [1.3, 20, 1.9], flex: 6 } }, in: 0.42, ease: 'land', effort: 0.4 }, { to: { y: 9.3, z: -0.5, tilt: 0, legs: { heel: 0 }, arms: { ...up, hand: [0.95, 18.6, 2.8] } }, in: 0.42, via: true, ease: 'push', effort: 0.3 }, { in: 0.5, effort: 0.3 }],
  props: [{ shape: 'sphere', size: [1.05], at: 'hands', offset: [0, 0.1, 0.1], material: 'dark', path: [null, null, null, null, [0, 24, 5.2], null, null] }, ...wall(6.3, 9).map((w) => ({ ...w, size: [9, 28, 0.4], at: [0, 14, 6.5] as const })), { shape: 'cylinder', size: [1.5, 0.06], at: [0, 24, 6.25], rotate: [0, 90, 0], material: 'accent' }],
  view: { az: 112 },
})
