import { exercise, chair, lift, sit } from '../engine/kit'

export default exercise({
  name: 'Big toe lift',
  label: 'Élévation du gros orteil seul',
  main: ['mollets'],
  help: [],
  start: { ...sit(), legL: { foot: [1.3, 3.9], yaw: 2 }, shape: { bigToe: 0 } },
  ...lift({ shape: { bigToe: 1 } }, { hold: 1 }),
  props: chair(),
  view: { az: -48, el: 14, on: [1.1, 0.8, 5], half: 2.1 },
})
