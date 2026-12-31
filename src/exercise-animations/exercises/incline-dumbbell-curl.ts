import { block, dumbbells, exercise, lift, pad } from '../engine/kit'

export default exercise({
  name: 'Incline dumbbell curl',
  label: 'Curl incliné aux haltères',
  main: ['biceps'],
  help: ['avantbras'],
  start: { y: 5.3, z: 0, tilt: -44, neck: [8, 0, 0], legs: { foot: [2.2, 3.8], yaw: 14 }, arms: { up: -46, plane: -16, turn: 20, bend: 8, thumb: [0.89, 0.19, -0.42], still: true } },
  ...lift({ arms: { bend: 130 } }, { go: 1.4, hold: 0.6, back: 2.2 }),
  grip: 1, props: [...dumbbells(), pad(['chest', 0, 0, 0], [2.7, 7.4, 0.7], [0, -0.6, -1.15]), block(2.9, 0.7, 3.4, 0, 0.7, 3.55, 'pad', [-10, 0, 0]), block(0.5, 3.6, 0.5, 0, 0.6, 0, 'steel'), block(0.5, 5, 0.5, 0, -4.4, 0, 'steel'), block(0.5, 0.4, 6, 0, -2, 0, 'steel')],
  view: { az: 60, el: 8 },
})
