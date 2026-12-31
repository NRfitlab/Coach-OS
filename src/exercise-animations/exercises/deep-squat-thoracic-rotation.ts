import { exercise, SQUAT, lift } from '../engine/kit'

export default exercise({
  name: 'Deep squat thoracic rotation',
  label: 'Squat profond avec rotation thoracique',
  main: ['obliques', 'fessiers'],
  help: ['quadriceps', 'adducteurs'],
  start: { ...SQUAT, depth: 1.08, tilt: 42, bend: 12, legs: { foot: [2.4, 0], yaw: 26 }, armL: { hand: ['head', 0.7, 0.5, -0.6], elbow: [1, -0.5, 0.6] }, armR: { hand: [0.4, 0.5, 2.6], elbow: [0.4, 0, -0.6], palm: 'down', fingers: 'fwd' } },
  ...lift({ twist: 48, neck: [0, 0, 18], armL: { hand: ['head', 0.7, 0.5, -0.6], elbow: [1, 0.7, -0.2] } }, { hold: 1 }),
  view: { az: 30 },
})
