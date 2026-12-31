import { exercise, HALF_KNEEL, lift } from '../engine/kit'

export default exercise({
  name: 'Half-kneeling thoracic rotation',
  label: 'Rotation thoracique à demi-genou',
  main: ['obliques', 'hautdos'],
  help: ['quadriceps'],
  start: { ...HALF_KNEEL, armL: { hand: ['head', 0.7, 0.5, -0.6], elbow: [1, 0.1, 0.4] }, armR: { hand: ['thighL', -0.5, -3.6, 1], elbow: [0.4, -0.3, 0.6] } },
  ...lift({ twist: 54, side: -6, neck: [0, 0, 14], armL: { hand: ['head', 0.7, 0.5, -0.6], elbow: [1, 0.7, 0] } }, { hold: 1 }),
  view: { az: 26 },
})
