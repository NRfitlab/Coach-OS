import { exercise, NECK_VIEW, chair, sit, sway } from '../engine/kit'

export default exercise({
  name: 'Neck half circles',
  label: 'Demi-cercles du cou',
  main: ['hautdos'],
  help: [],
  start: { ...sit(), neck: [38, 0, 0] },
  ...sway({ neck: [12, 34, 0] }, { neck: [12, -34, 0] }, 1.9, 0.2),
  props: chair(),
  view: { az: 18, ...NECK_VIEW },
})
