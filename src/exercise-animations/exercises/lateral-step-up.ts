import { exercise, AT_SIDES, dumbbells, lift, step } from '../engine/kit'

export default exercise({
  name: 'Lateral step-up',
  label: 'Montée latérale sur box',
  main: ['fessiers', 'quadriceps'],
  help: [],
  start: { x: 0.4, tilt: 16, y: 8.5, z: -0.8, legL: { foot: [2, 0], h: 3, yaw: 4 }, legR: { foot: [1, 0], yaw: 4 }, arms: AT_SIDES },
  ...lift({ x: 1.6, y: 12.05, tilt: 3, z: -0.4, legR: { foot: [-0.4, 0.2], h: 3.3, yaw: 4 } }, { back: 1.9 }),
  grip: 1, load: 0.2,
  props: [...dumbbells(), ...step(3, 0.6, { w: 3.6, d: 4, x: 2.2 })],
  view: { az: 18 },
})
