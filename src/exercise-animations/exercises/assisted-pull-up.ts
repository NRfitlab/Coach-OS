import { exercise, BAR_Y, hang, highBar, lift, pad } from '../engine/kit'

export default exercise({
  name: 'Assisted pull-up',
  label: 'Traction assistée',
  main: ['dorsaux'],
  help: ['biceps'],
  start: { ...hang(3.4), legs: { hip: 12, bend: 100, abd: 0, point: 60 } },
  ...lift({ y: 14.2, z: -0.9, tilt: -8, arms: { elbow: [0.7, -1, -0.1] } }),
  grip: 1,
  props: [...highBar(BAR_Y), pad(['shinL', 0, 0, 0], [3.8, 0.5, 2.6], [-1.4, -1.4, 0.75], [90, 0, 0])],
  view: { az: 44 },
})
