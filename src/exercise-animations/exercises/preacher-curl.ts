import { exercise, barbell, block, lift } from '../engine/kit'

// Le buste se penche et les épaules avancent : les aisselles arrivent sur le bord haut du pupitre.
// Le pupitre suit l'arrière des bras, mesuré de l'aisselle au coude (37° sous l'horizontale).
export default exercise({
  name: 'Preacher curl',
  label: 'Curl pupitre',
  main: ['biceps'],
  help: [],
  start: { y: 5.7, z: 0, tilt: 22, bend: 8, protract: 14, neck: [-14, 0, 0], legs: { foot: [2, 3.4], yaw: 14 }, arms: { up: 70, plane: 2, turn: 6, bend: 12, thumb: [0.996, -0.027, -0.084], still: true } },
  ...lift({ arms: { bend: 122 } }),
  grip: 1,
  props: [...barbell('hands', { plate: 1.3, length: 13 }), block(5.2, 0.5, 2.2, 0, 3.86, 7.29, 'pad', [37, 0, 0]), block(0.6, 7.2, 0.6, 0, 3.8, 0, 'steel'), block(3, 0.6, 3, 0, -0.2, 4.1), block(0.6, 4.1, 0.6, 0, 0, 0, 'steel'), block(0.5, 0.35, 5.2, 0, 1.9, 0, 'steel')],
  view: { az: 58 },
})
