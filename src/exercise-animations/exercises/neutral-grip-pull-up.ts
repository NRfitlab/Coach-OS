import { exercise, BAR_Y, hang, highBar, lift } from '../engine/kit'

export default exercise({
  name: 'Neutral-grip pull-up',
  label: 'Traction prise neutre',
  main: ['dorsaux'],
  help: ['biceps', 'hautdos'],
  start: hang(2.1, [0.5, -0.5, 1], 'back'),
  ...lift({ y: 14.2, z: -0.9, tilt: -8, arms: { elbow: [0.4, -1, 0.3] } }),
  grip: 1,
  props: [...highBar(BAR_Y, -1.6), ...[2.1, -2.1].map((x) => ({ shape: 'box' as const, size: [0.3, 0.3, 3.4], at: [x, BAR_Y, 0] as const, material: 'steel' as const }))],
  view: { az: 44 },
})
