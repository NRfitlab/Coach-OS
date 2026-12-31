import { exercise, BAR_Y, hang, highBar, lift, link } from '../engine/kit'

export default exercise({
  name: 'Weighted pull-up',
  label: 'Traction lestée',
  main: ['dorsaux'],
  help: ['biceps', 'hautdos'],
  start: hang(3.4),
  ...lift({ y: 14.2, z: -0.9, tilt: -8, arms: { elbow: [0.7, -1, -0.1] } }),
  grip: 1,
  props: [...highBar(BAR_Y), link(['pelvis', 0.9, 0.1, 1.1], ['pelvis', 0, -2.4, 1.6], 'steel', 0.07), link(['pelvis', -0.9, 0.1, 1.1], ['pelvis', 0, -2.4, 1.6], 'steel', 0.07), { shape: 'cylinder', size: [1.5, 0.4], at: ['pelvis', 0, -3.6, 1.7], rotate: [0, 90, 0], material: 'dark' }],
  view: { az: 44 },
})
