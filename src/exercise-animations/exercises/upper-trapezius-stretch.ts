import { exercise, NECK_VIEW, chair, sit } from '../engine/kit'

export default exercise({
  name: 'Upper trapezius stretch',
  label: 'Étirement du trapèze supérieur',
  main: ['hautdos'],
  help: [],
  start: { ...sit(), neck: [0, 0, 0], armL: { hand: [2.2, 4.5, 0.3], elbow: [0.4, 0, -1], palm: 'in', fingers: 'down' }, armR: { hand: ['thighR', 0, -3, 1.2] } },
  rest: 0.7, steps: [{ to: { neck: [1, 19, 0], armR: { hand: [4.6, 13, 2.4], elbow: [0.6, -1, -0.2], palm: 'in', fingers: 'up' } }, in: 0.9, via: true, ease: 'push' }, { to: { neck: [2, 38, 0], armR: { hand: ['head', -0.85, 1, 0.1], elbow: [1, 0.5, 0], palm: [1, -0.4, 0], fingers: [-0.8, -0.6, 0] } }, in: 0.95, hold: 3, ease: 'land' }, { to: { neck: [1, 19, 0], armR: { hand: [4.6, 13, 2.4], elbow: [0.6, -1, -0.2], palm: 'in', fingers: 'up' } }, in: 0.8, via: true, ease: 'push' }, { in: 0.85, ease: 'land' }],
  props: chair(),
  view: { az: 10, ...NECK_VIEW },
})
