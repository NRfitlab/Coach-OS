import { block, dumbbells, exercise, lift } from '../engine/kit'

export default exercise({
  name: 'Concentration curl',
  label: 'Curl concentré',
  main: ['biceps'],
  help: ['avantbras'],
  start: { y: 5.55, z: 0, tilt: 42, bend: 14, neck: [-4, 0, 0], legs: { foot: [3.7, 3.4], yaw: 42, knee: [0.8, 1, 0.8] }, armL: { up: 53, plane: 12, bend: 20, thumb: 'out', still: true }, armR: { hand: ['thighR', 0.1, -3.4, 1], elbow: [1, 0.3, -0.2], palm: [0, -1, -0.3], fingers: [-0.7, -0.2, 0.7] } },
  ...lift({ armL: { bend: 132 } }, { go: 1.4, hold: 0.7, back: 2.1 }),
  grip: 0.8, props: [...dumbbells(['handL']), block(6, 0.8, 2.8, 0, -0.2, 3.8), block(0.5, 3.8, 0.5, 2, -0.2, 0, 'steel'), block(0.5, 3.8, 0.5, -2, -0.2, 0, 'steel')],
  view: { az: 24 },
})
