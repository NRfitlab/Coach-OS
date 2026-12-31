import { exercise, chair, lift, sit } from '../engine/kit'

export default exercise({
  name: 'Toe spreading',
  label: 'Écartement des orteils',
  main: ['mollets'],
  help: [],
  start: { ...sit(), legL: { foot: [1.3, 3.9], yaw: 2 }, shape: { toesSpread: 0 } },
  ...lift({ shape: { toesSpread: 2 } }, { hold: 1.8 }),
  props: chair(),
  view: { az: 20, el: 34, on: [1.2, 0.8, 5], half: 2.1 },
})
