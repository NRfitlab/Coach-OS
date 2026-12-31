import { exercise, NECK_VIEW, chair, hold, sit } from '../engine/kit'

export default exercise({
  name: 'Neck isometric side press',
  label: 'Pression isométrique latérale du cou',
  main: ['hautdos'],
  help: [],
  start: { ...sit(), neck: [0, -2, 0], armL: { hand: ['head', 1.02, 0.7, 0.2], elbow: [1, -0.5, 0.2], palm: 'in', fingers: 'up' } },
  ...hold({ neck: [0, 1, 0] }, { go: 0.8, back: 0.8, hold: 2.6 }),
  props: chair(),
  view: { az: 14, ...NECK_VIEW },
})
