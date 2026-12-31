import { exercise, NECK_VIEW, chair, hold, sit } from '../engine/kit'

export default exercise({
  name: 'Scalene stretch',
  label: 'Étirement des scalènes',
  main: ['hautdos'],
  help: [],
  start: { ...sit(), neck: [0, 0, 0], armL: { hand: [2.2, 4.5, 0.3], elbow: [0.4, 0, -1], palm: 'in', fingers: 'down' }, armR: { hand: ['thighR', 0, -3, 1.2] } },
  ...hold({ neck: [-14, 32, 16] }),
  props: chair(),
  view: { az: 24, ...NECK_VIEW },
})
