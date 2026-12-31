import { exercise, NECK_VIEW, chair, sit, sway } from '../engine/kit'

export default exercise({
  name: 'Neck flexion and extension',
  label: 'Flexion et extension douces du cou',
  main: ['hautdos'],
  help: [],
  start: { ...sit(), neck: [0, 0, 0] },
  ...sway({ neck: [44, 0, 0] }, { neck: [-34, 0, 0] }, 1.6, 0.5),
  props: chair(),
  view: { az: 66, ...NECK_VIEW },
})
