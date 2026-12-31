import { exercise, BAR_Y, hang, highBar, lift } from '../engine/kit'

export default exercise({
  name: 'Chin-up',
  label: 'Traction supination',
  main: ['dorsaux', 'biceps'],
  help: ['hautdos'],
  start: hang(2, [0.4, -0.5, 1], 'out'),
  ...lift({ y: 14.3, z: -0.95, tilt: -8, arms: { elbow: [0.2, -1, 0.5] } }),
  grip: 1,
  props: highBar(BAR_Y),
  view: { az: 44 },
})
