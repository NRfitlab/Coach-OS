import { exercise, cable, lift } from '../engine/kit'

export default exercise({
  name: 'Pallof press',
  label: 'Pallof press',
  main: ['obliques', 'abdominaux'],
  help: [],
  start: { y: 8.7, z: -0.5, tilt: 6, legs: { foot: [1.9, 0], yaw: 8 }, arms: { hand: ['chest', 0.42, -0.4, 2.1], elbow: [1, -0.6, 0], thumb: 'up' } },
  ...lift({ arms: { hand: ['chest', 0.42, -0.2, 6] } }, { hold: 1.3 }),
  grip: 0.8,
  props: cable([9.5, 12.8, 2]),
  view: { az: 26 },
})
