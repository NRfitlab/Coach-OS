import { exercise, KB_SWING, kettlebells, rep } from '../engine/kit'

const legs = { legL: { foot: [2, 0], yaw: -34 }, legR: { foot: [2, 0], yaw: 44 } } as const

export default exercise({
  name: 'Kettlebell windmill',
  label: 'Moulin au kettlebell',
  main: ['obliques', 'deltoides'],
  help: ['fessiers', 'ischios'],
  start: { y: 8.9, x: 0, z: 0, ...legs, armL: { reach: [2.1, 0.1], elbow: [1, 0, 0], thumb: 'back' }, armR: { hand: [2.7, 8.9, 0.9], elbow: [0.6, 0, -0.6], fingers: 'down', palm: 'in' }, neck: [-14, 0, 12] },
  // la hanche part du côté de la charge, le buste s'ouvre vers le plafond, la main libre descend le long de la jambe
  ...rep({ y: 8.35, x: 1.3, z: -0.4, tilt: 72, turn: -46, twist: 44, neck: [0, 0, 54], armL: { reach: [0.2, 3.2], elbow: [1, 0, 0], thumb: 'back' }, armR: { hand: [2.6, 2.7, 2.2], elbow: [0.6, 0, -0.6], fingers: 'down', palm: 'in' } }, { rest: 0.7, go: 2.4, hold: 0.5, back: 2 }),
  grip: 0.9,
  props: kettlebells(['handL'], 0.85, { swing: [KB_SWING] }),
  view: { az: 6 },
})
