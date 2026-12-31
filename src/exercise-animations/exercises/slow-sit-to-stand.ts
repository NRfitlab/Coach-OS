import { exercise, CROSSED, chair, lift, sit } from '../engine/kit'

export default exercise({
  name: 'Slow sit-to-stand',
  label: 'Assis-debout lent',
  main: ['quadriceps', 'fessiers'],
  help: ['ischios'],
  start: { ...sit(), tilt: 6, legs: { foot: [1.6, 3], yaw: 8 }, arms: CROSSED },
  ...lift({ y: 9.3, z: 2.6, tilt: 2 }, { go: 2.3, back: 2.9 }),
  props: chair(),
  view: { az: 56 },
})
