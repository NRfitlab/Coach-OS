import { exercise, chair, lift, sit } from '../engine/kit'

export default exercise({
  name: 'Short foot exercise',
  label: 'Pied court',
  main: ['mollets'],
  help: [],
  start: { ...sit(), legL: { foot: [1.3, 3.9], yaw: 2 }, shape: { bigToe: 0 } },
  ...lift({ legL: { foot: [1.3, 3.78], yaw: 2, invert: 5, heel: 5 } }, { hold: 1.8, go: 1.2 }),
  props: chair(),
  view: { az: -52, el: 8, on: [1.1, 0.9, 4.8], half: 2.1 },
})
