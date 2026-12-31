import { exercise, STAND, rep, wall } from '../engine/kit'

export default exercise({
  name: 'Forearm wall slide',
  label: 'Glissement des avant-bras au mur',
  main: ['hautdos'],
  help: ['deltoides'],
  start: { ...STAND, z: 0.2, tilt: 4, arms: { hand: [2, 15.3, 3.8], elbow: [0.2, -1, 0.7], palm: 'in', fingers: 'up' } },
  ...rep({ z: 0.5, tilt: 6, arms: { hand: [2.4, 18.6, 3.8], elbow: [0.3, -1, 0.7], palm: 'in', fingers: 'up' } }, { go: 1.9, hold: 0.4, back: 1.8 }),
  grip: -0.6,
  props: wall(4.35, 8),
  view: { az: 66 },
})
