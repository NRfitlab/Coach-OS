import { exercise, AT_SIDES, block, dumbbells, lift } from '../engine/kit'

export default exercise({
  name: 'Single-leg calf raise',
  label: 'Montée sur pointes à une jambe',
  main: ['mollets'],
  help: [],
  start: { lock: 1, z: -0.3, x: 0.3, tilt: 1, legL: { foot: [0.6, 0], h: 1, yaw: 4, heel: -16, onBall: true }, legR: { hip: 8, bend: 62, abd: 0, point: 20 }, armL: AT_SIDES, armR: { hand: [2.7, 11, 3.2], elbow: [0.4, -1, -0.5], thumb: 'up' } },
  ...lift({ z: 0.35, legL: { heel: 42 } }, { hold: 1 }),
  grip: 1,
  props: [...dumbbells(['handL']), block(5, 0.95, 2, 0, 1.1, 0, 'wood'), block(0.4, 13, 0.4, -2.7, 3.2, 0, 'dark')],
  view: { az: 58 },
})
