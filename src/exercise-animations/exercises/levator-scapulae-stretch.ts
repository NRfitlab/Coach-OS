import { exercise, NECK_VIEW, chair, hold, sit } from '../engine/kit'

export default exercise({
  name: 'Levator scapulae stretch',
  label: 'Étirement de l’élévateur de la scapula',
  main: ['hautdos'],
  help: [],
  start: { ...sit(), neck: [0, 0, 0], armL: { hand: [2.2, 4.5, 0.3], elbow: [0.4, 0, -1], palm: 'in', fingers: 'down' }, armR: { hand: ['thighR', 0, -3, 1.2] } },
  ...hold({ neck: [30, 0, -44], armR: { hand: ['head', 0.3, 1.1, -0.6], elbow: [0.8, 0.4, 0.6], palm: 'fwd', fingers: [-0.6, -0.6, -0.4] } }),
  props: chair(),
  view: { az: 24, ...NECK_VIEW },
})
