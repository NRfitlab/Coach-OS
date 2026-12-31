import { exercise, QUAD, lift } from '../engine/kit'

export default exercise({
  name: 'Quadruped thoracic rotation',
  label: 'Rotation thoracique à quatre pattes',
  main: ['obliques', 'hautdos'],
  help: ['pectoraux'],
  start: { ...QUAD, twist: -20, armL: { hand: ['head', 0.7, 0.5, -0.6], elbow: [1, -0.6, 0.2] } },
  ...lift({ twist: 52, neck: [0, 0, 16], armL: { hand: ['head', 0.7, 0.5, -0.6], elbow: [0.6, 1, 0] } }, { hold: 0.8, go: 1.5, back: 1.4 }),
  grip: -1,
  view: { az: 38, el: 10 },
})
