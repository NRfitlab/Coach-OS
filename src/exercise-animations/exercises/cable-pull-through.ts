import { exercise, STAND, cable, handle, lift } from '../engine/kit'

export default exercise({
  name: 'Cable pull-through',
  label: 'Tirage à la poulie entre les jambes',
  main: ['fessiers', 'ischios'],
  help: [],
  start: { ...STAND, y: 8.3, tilt: 66, legs: { foot: [1.9, 0], yaw: 12 }, arms: { hand: [0.4, 5.6, -0.8], elbow: [1, 0, -0.4], thumb: 'in', flex: 8 } },
  ...lift({ depth: 0, tilt: -2, arms: { hand: [0.4, 8.2, 1.9], flex: 8 } }),
  grip: 1,
  props: [...cable([0, 1.6, -10]), handle(1.6)],
  view: { az: 66 },
})
