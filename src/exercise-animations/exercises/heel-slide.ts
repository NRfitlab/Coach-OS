import { exercise, SUPINE, lift } from '../engine/kit'

export default exercise({
  name: 'Heel slide',
  label: 'Glissement du talon',
  main: ['ischios', 'quadriceps'],
  help: [],
  start: { ...SUPINE, z: 0, legL: { ankle: [1, 0.75, 8.6], knee: [0, 1, 0], point: 0 } },
  ...lift({ legL: { ankle: [1, 0.75, 3], knee: [0, 1, 0], point: 0 } }, { go: 2.2, hold: 0.8, back: 2.4 }),
  view: { az: 74 },
})
