import { exercise, block, chair, sit, sway } from '../engine/kit'

export default exercise({
  name: 'Forearm ball massage',
  label: 'Auto-massage de l’avant-bras à la balle',
  main: ['avantbras'],
  help: [],
  start: { ...sit(), tilt: 12, armL: { hand: ['thighL', 0, -3, 1.2] }, armR: { hand: [1.5, 8.95, 6], elbow: [1, 0, -1], palm: 'down', fingers: 'fwd' } },
  ...sway({ armR: { hand: [1.5, 8.95, 5.4] } }, { armR: { hand: [1.5, 8.95, 6.5] } }, 1.3, 0.15),
  props: [...chair(), block(7, 0.4, 4.6, 0, 5.6, 7.55, 'wood'), ...[-3.2, 3.2].map((x) => block(0.35, 7.5, 0.35, x, 7.5, 0, 'steel')), { shape: 'sphere', size: [0.36], at: [-2.7, 8.36, 4], material: 'accent' }],
  view: { az: -40, el: 12 },
})
