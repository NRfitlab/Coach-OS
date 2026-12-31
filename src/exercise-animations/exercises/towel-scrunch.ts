import { exercise, chair, lift, pad, sit } from '../engine/kit'

export default exercise({
  name: 'Towel scrunch',
  label: 'Griffe de serviette',
  main: ['mollets'],
  help: [],
  start: { ...sit(), legL: { foot: [1.3, 3.9], yaw: 2 }, shape: { toesCurl: 0 } },
  ...lift({ legL: { foot: [1.3, 3.8], yaw: 2, heel: 4 }, shape: { toesCurl: 1.6 } }, { go: 0.7, hold: 0.3, back: 0.7, rest: 0.3 }),
  props: [...chair(), pad([1.35, 0.03, 6], [2.4, 0.06, 5])],
  view: { az: 46, el: 20, on: [1.2, 1.1, 5], half: 2.6 },
})
