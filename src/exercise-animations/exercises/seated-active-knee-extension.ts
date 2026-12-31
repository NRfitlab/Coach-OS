import { exercise, chair, lift, sit } from '../engine/kit'

export default exercise({
  name: 'Seated active knee extension',
  label: 'Extension active du genou assis',
  main: ['quadriceps'],
  help: [],
  start: { ...sit() },
  ...lift({ legL: { hip: 88, bend: 3, abd: 0, point: -14 } }, { hold: 1.2 }),
  props: chair(),
  view: { az: 62 },
})
