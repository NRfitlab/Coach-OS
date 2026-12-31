import { exercise, STAND, cable, handle, lift } from '../engine/kit'

export default exercise({
  name: 'Straight-arm pulldown',
  label: 'Tirage bras tendus à la poulie',
  main: ['dorsaux'],
  help: ['abdominaux'],
  start: { ...STAND, y: 8.9, tilt: 26, arms: { hand: [1.8, 16.3, 4.6], elbow: [1, -0.3, 0.2], thumb: 'in', flex: 6 } },
  ...lift({ tilt: 14, arms: { hand: [1.8, 8.6, 2.5], elbow: [1, 0.1, -0.3] } }),
  grip: 1,
  props: [...cable([0, 19, 7.5]), handle(5.4)],
  view: { az: 62 },
})
