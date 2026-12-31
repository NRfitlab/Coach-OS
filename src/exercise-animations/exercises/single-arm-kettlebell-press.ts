import { exercise, KB_RACK, KB_SWING, kettlebells, lift, STAND } from '../engine/kit'

export default exercise({
  name: 'Single-arm kettlebell press',
  label: 'Développé à un bras au kettlebell',
  main: ['deltoides'],
  help: ['triceps', 'abdominaux', 'obliques'],
  start: { ...STAND, armL: KB_RACK, armR: { up: 26, plane: 88, bend: 12 } },
  ...lift({ armL: { reach: [2.2, 0.2], elbow: [1, 0, 0], thumb: 'back' }, armR: { up: 36, plane: 88, bend: 8 } }, { go: 1.5, hold: 0.8, back: 2 }),
  grip: 1,
  props: kettlebells(['handL'], 0.9, { swing: [KB_SWING] }),
  view: { az: 38 },
})
