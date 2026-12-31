import { exercise, BEHIND_HEAD, NECK_VIEW, chair, hold, sit } from '../engine/kit'

export default exercise({
  name: 'Neck isometric extension press',
  label: 'Pression isométrique du cou en extension',
  main: ['hautdos'],
  help: [],
  start: { ...sit(), neck: [4, 0, 0], arms: BEHIND_HEAD },
  ...hold({ neck: [1, 0, 0] }, { go: 0.8, back: 0.8, hold: 2.6 }),
  props: chair(),
  view: { az: 62, ...NECK_VIEW },
})
