import { exercise, CROSSED, chair, sides, sit } from '../engine/kit'

export default exercise({
  name: 'Seated thoracic rotation',
  label: 'Rotation thoracique assis',
  main: ['obliques'],
  help: ['hautdos'],
  start: { ...sit(), arms: CROSSED },
  ...sides({ twist: 50, neck: [0, 0, 10] }),
  props: chair(),
  view: { az: 20, el: 14 },
})
