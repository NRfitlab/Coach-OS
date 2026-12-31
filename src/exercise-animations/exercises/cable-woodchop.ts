import { cable, exercise, handle } from '../engine/kit'
import type { Pose } from '../engine/types'

const MID: Pose = { y: 8.8, x: 0, z: -0.4, tilt: 6, turn: 0, twist: 0, legs: { foot: [2.1, 0], yaw: 4, heel: 2 }, armL: { hand: [0.3, 12.1, 6.1], elbow: [1, -0.6, 0], thumb: 'up' }, armR: { hand: [0.1, 11.9, 6.1], elbow: [1, -0.6, 0], thumb: 'up' } }

export default exercise({
  name: 'Cable woodchop',
  label: 'Rotation du tronc à la poulie (woodchop)',
  main: ['obliques'],
  help: ['abdominaux', 'deltoides'],
  start: { y: 8.9, x: 0.5, z: -0.2, tilt: 4, turn: 26, twist: 26, legL: { foot: [2.1, 0], yaw: 22 }, legR: { foot: [2.1, 0], yaw: -16, heel: 14 }, armL: { hand: [4.4, 12.2, 4.4], elbow: [0.6, -1, -0.4], thumb: 'up' }, armR: { hand: [-4.1, 12, 4.7], elbow: [0.4, -1, 0], thumb: 'up' } },
  rest: 0.7,
  // bras presque tendus tout du long : c'est le tronc qui emmène la poignée
  steps: [{ to: MID, in: 0.8, via: true }, { to: { y: 8.45, x: -0.5, z: -0.3, tilt: 6, turn: -30, twist: -28, legL: { foot: [2.1, 0], yaw: -24, heel: 24 }, legR: { foot: [2.1, 0], yaw: 24, heel: 0 }, armL: { hand: [-3.6, 12, 4.7], elbow: [0.4, -1, 0], thumb: 'up' }, armR: { hand: [3.9, 11.8, 4.5], elbow: [0.6, -1, -0.4], thumb: 'up' } }, in: 0.8, hold: 0.5 }, { to: MID, in: 1, via: true, effort: 0.7 }, { in: 1 }],
  grip: 1,
  props: [...cable([10, 12.1, 3.5]), handle(1.4)],
  view: { az: 14 },
})
