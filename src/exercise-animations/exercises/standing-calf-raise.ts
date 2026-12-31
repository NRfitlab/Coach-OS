import { exercise, AT_SIDES, block, dumbbells, lift } from '../engine/kit'

export default exercise({
  name: 'Standing calf raise',
  label: 'Montée sur pointes debout',
  main: ['mollets'],
  help: [],
  start: { lock: 1, z: -0.3, tilt: 1, legs: { foot: [1.1, 0], h: 1, yaw: 4, heel: -16, onBall: true }, arms: AT_SIDES },
  ...lift({ z: 0.35, legs: { heel: 42 } }, { hold: 1 }),
  grip: 1,
  props: [...dumbbells(), block(5, 0.95, 2, 0, 1.1, 0, 'wood')],
  view: { az: 58 },
})
