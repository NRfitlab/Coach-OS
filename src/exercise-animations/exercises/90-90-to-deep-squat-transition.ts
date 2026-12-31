import { exercise, NINETY, through } from '../engine/kit'

export default exercise({
  name: '90/90 to deep squat transition',
  label: 'Transition 90/90 vers squat profond',
  main: ['fessiers'],
  help: ['quadriceps', 'adducteurs'],
  start: NINETY,
  ...through({ y: 2.6, z: 1.2, tilt: 34, legL: { foot: [1.9, 3.2], yaw: 24, heel: 22 }, legR: { foot: [2.4, 1.4], yaw: 34, heel: 40 }, arms: { hand: [2.6, 0.02, 5.4], elbow: [0.4, 0, -1], palm: 'down', fingers: 'fwd' } }, { y: 3.7, z: 1.4, tilt: 32, bend: 8, legs: { foot: [2.2, 2.7], yaw: 26, heel: 4 }, arms: { hand: ['chest', 0.25, 0.1, 2.6], elbow: [1, -0.7, 0], palm: 'in', fingers: 'up' } }, { go: 2.6, hold: 1.2, back: 2.6 }),
  view: { az: 40 },
})
