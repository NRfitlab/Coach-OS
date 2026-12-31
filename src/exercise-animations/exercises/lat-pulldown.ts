import { exercise, SITTING, block, cable, handle, lift } from '../engine/kit'

export default exercise({
  name: 'Lat pulldown',
  label: 'Tirage vertical à la poulie',
  main: ['dorsaux'],
  help: ['biceps', 'hautdos'],
  start: { ...SITTING, tilt: -8, legs: { foot: [1.6, 3.4], yaw: 8 }, arms: { hand: [3.6, 16.6, 1.2], elbow: [0.6, -1, 0.5], thumb: 'in' } },
  ...lift({ tilt: -8, arms: { hand: [3.6, 10.9, 1.2], elbow: [0.35, -1, 0.3] } }),
  grip: 1,
  props: [...cable([0, 20.5, 1.2]).slice(0, 2), handle(10.5), block(3.2, 0.6, 3, 0, 0.2, 4), block(0.7, 4, 0.7, 0, 0.2, 0, 'dark'), { shape: 'cylinder', size: [0.45, 4.6], at: [0, 6.5, 2.9], material: 'pad' }],
  view: { az: 40 },
})
