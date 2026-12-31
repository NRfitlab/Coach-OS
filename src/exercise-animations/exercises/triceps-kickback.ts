import { block, dumbbells, exercise, lift } from '../engine/kit'

export default exercise({
  name: 'Triceps kickback',
  label: 'Extension triceps buste penché (kickback)',
  main: ['triceps'],
  help: ['deltoides'],
  start: { y: 8.75, z: -0.8, x: 0.2, tilt: 74, neck: [-10, 0, 0], legL: { foot: [1.1, -2.2], yaw: 6 }, legR: { ankle: [1.3, 5.25, -3.3], knee: [0, -1, 1], point: 80 }, armR: { hand: [1.7, 4.85, 3.9], elbow: [0.6, 0, -1], palm: 'down', fingers: 'fwd' }, armL: { up: 9, plane: 90, bend: 88, turn: 0, thumb: 'fwd', still: true } },
  ...lift({ armL: { bend: 6 } }, { go: 1.1, hold: 0.8, back: 1.8 }),
  grip: 0.8, props: [...dumbbells(['handL'], 0.5), block(2.6, 0.8, 11, -1.5, 0.2, 3.8), block(0.5, 3.8, 0.5, -1.5, 4, 0, 'steel'), block(0.5, 3.8, 0.5, -1.5, -3.6, 0, 'steel')],
  view: { az: 76 },
})
