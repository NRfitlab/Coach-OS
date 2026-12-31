import { exercise, BAR_Y, hang, highBar, lift } from '../engine/kit'

export default exercise({
  name: 'Pull-up',
  label: 'Traction pronation',
  main: ['dorsaux'],
  help: ['biceps', 'hautdos', 'abdominaux'],
  start: hang(3.4),
  ...lift({ y: 14.2, z: -0.9, tilt: -8, arms: { elbow: [0.7, -1, -0.1] } }),
  grip: 1,
  props: highBar(BAR_Y),
  view: { az: 44 },
})
