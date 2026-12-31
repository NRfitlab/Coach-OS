import { exercise, NECK_VIEW, chair, sides, sit } from '../engine/kit'

export default exercise({
  name: 'Seated neck rotation',
  label: 'Rotation active du cou assis',
  main: ['hautdos'],
  help: [],
  start: { ...sit(), neck: [0, 0, 0] },
  ...sides({ neck: [0, 0, 62] }),
  props: chair(),
  view: { az: 14, ...NECK_VIEW },
})
