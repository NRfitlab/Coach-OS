import { exercise, CLEAN_GRIP, PULL_DOWN, PULL_FLOOR, PULL_HIGH, PULL_HIP, PULL_KNEE, PULL_TURN, PULL_UP, RACK_LOW, RACK_OFF, RACK_STAND, barbell } from '../engine/kit'

const over = { reach: [CLEAN_GRIP, 0.6], elbow: [0, -1, 0.8], thumb: 'in' } as const

export default exercise({
  name: 'Clean and jerk',
  label: 'Épaulé-jeté',
  main: ['quadriceps', 'fessiers', 'deltoides', 'abdominaux'],
  help: [],
  start: PULL_FLOOR,
  rest: 0.7,
  steps: [{ to: PULL_KNEE, in: 0.75, effort: 0.8 }, { to: PULL_HIP, in: 0.35, via: true, ease: 'push' }, { to: PULL_HIGH, in: 0.25, via: true, ease: 'linear' }, { to: PULL_UP, in: 0.2, via: true, ease: 'linear' }, { to: PULL_TURN, in: 0.2, via: true, ease: 'linear' }, { to: RACK_LOW, in: 0.25, hold: 0.2, ease: 'land', effort: 0.8 }, { to: { ...RACK_STAND, neck: [-14, 0, 0] }, in: 1.2, hold: 0.7 }, { to: { ...RACK_STAND, depth: undefined, y: 8.1, neck: [-12, 0, 0] }, in: 0.5, effort: 0.5 }, { to: { y: 9.6, z: -0.4, tilt: -6, legL: { foot: [1.3, 0.6], yaw: 4, heel: 25 }, legR: { foot: [1.3, -0.6], yaw: 6, heel: 40 }, neck: [-14, 0, 0], arms: { hand: ['chest', CLEAN_GRIP, 2.7, 3], elbow: [0, -0.7, 0.8], fingers: [0.1, -0.5, -0.86], palm: [0.1, 0.85, -0.5], local: true } }, in: 0.3, via: true, ease: 'push' }, { to: { y: 7.5, z: 0, tilt: 0, neck: [0, 0, 0], legL: { foot: [1.3, 3.4], yaw: 2, heel: 0 }, legR: { foot: [1.3, -4.2], yaw: 0, heel: 46 }, arms: over }, in: 0.32, hold: 0.6, ease: 'land' }, { to: { ...RACK_STAND, ...RACK_OFF, neck: [0, 0, 0], arms: over }, in: 1, hold: 0.7 }, { to: { ...RACK_STAND, ...RACK_OFF, neck: [-22, 0, 0], arms: { hand: ['chest', CLEAN_GRIP, 3, 3.4], elbow: [0.1, -1, 0.7], thumb: 'in' } }, in: 0.5, via: true, ease: 'push', effort: 0.4 }, { to: { ...RACK_STAND, neck: [-16, 0, 0] }, in: 0.45, ease: 'land', effort: 0.4 }, { to: { ...PULL_TURN, neck: [0, 0, 0], y: 9.2 }, in: 0.4, via: true, ease: 'push', effort: 0.4 }, { to: PULL_DOWN, in: 0.2, via: true, ease: 'linear', effort: 0.4 }, { to: PULL_HIP, in: 0.40, ease: 'land', effort: 0.4 }, { to: PULL_KNEE, in: 0.55, via: true, ease: 'push', effort: 0.4 }, { in: 0.55, ease: 'land' }],
  grip: 1, load: 0.6,
  props: barbell(),
  view: { az: 52 },
})
