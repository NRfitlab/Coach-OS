import { exercise, NINETY, mirror } from '../engine/kit'

export default exercise({
  name: '90/90 hip switch',
  label: 'Bascule de hanches 90/90',
  main: ['quadriceps', 'fessiers'],
  help: [],
  start: { ...NINETY },
  rest: 0.7,
  steps: [{ to: { tilt: -22, legs: { foot: [2.8, 4.2], yaw: 24, knee: [0.1, 1, 0.2] }, legL: { foot: [2.8, 4.2], yaw: 24 }, legR: { foot: [2.8, 4.2], yaw: 24 } }, in: 1.1, effort: 0.7 }, { to: mirror(NINETY), in: 1.1, hold: 0.7 }, { to: { tilt: -22, legL: { foot: [2.8, 4.2], yaw: 24, knee: [0.1, 1, 0.2] }, legR: { foot: [2.8, 4.2], yaw: 24, knee: [0.1, 1, 0.2] } }, in: 1.1, effort: 0.7 }, { in: 1.1 }],
  grip: -1,
  view: { az: 28, el: 12 },
})
