import { exercise, NECK_VIEW, chair, sides, sit } from '../engine/kit'

export default exercise({
  name: 'Seated neck side bend',
  label: 'Inclinaison latérale active du cou assis',
  main: ['hautdos'],
  help: [],
  start: { ...sit(), neck: [0, 0, 0] },
  ...sides({ neck: [0, 36, 0] }),
  props: chair(),
  view: { az: 8, ...NECK_VIEW },
})
