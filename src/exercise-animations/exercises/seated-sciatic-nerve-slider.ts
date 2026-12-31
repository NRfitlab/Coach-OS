import { exercise, chair, lift, sit } from '../engine/kit'

export default exercise({
  name: 'Seated sciatic nerve slider',
  label: 'Glissement du nerf sciatique assis',
  main: ['ischios'],
  help: ['mollets'],
  start: { ...sit(), tilt: -4, bend: 26, neck: [34, 0, 0] },
  ...lift({ tilt: 2, bend: 2, neck: [-16, 0, 0], legL: { hip: 86, bend: 8, abd: 0, point: -14 } }, { go: 1.5, hold: 0.4, back: 1.5, rest: 0.3 }),
  props: chair(),
  view: { az: 64 },
})
