import { exercise, NECK_VIEW, chair, hold, sit } from '../engine/kit'

export default exercise({
  name: 'Neck isometric flexion press',
  label: 'Pression isométrique du cou en flexion',
  main: ['hautdos'],
  help: [],
  start: { ...sit(), neck: [-2, 0, 0], armR: { hand: ['head', 0, 1.1, 1.25], elbow: [0.6, -1, 0.4], palm: 'back', fingers: [-0.8, 0.6, 0] } },
  ...hold({ neck: [1, 0, 0] }, { go: 0.8, back: 0.8, hold: 2.6 }),
  props: chair(),
  view: { az: 40, ...NECK_VIEW },
})
