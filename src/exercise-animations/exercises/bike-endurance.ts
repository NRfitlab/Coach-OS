import { exercise, bikeFrame, handle, link, pedal } from '../engine/kit'

export default exercise({
  name: 'Bike endurance',
  label: 'Vélo en endurance',
  main: ['quadriceps', 'fessiers'],
  help: ['mollets', 'ischios'],
  ...pedal({ seconds: 0.95, tilt: 44, arms: () => ({ arms: { hand: [1.8, 11.4, 4.6], elbow: [0.7, -1, -0.3], thumb: 'in' } }) }),
  grip: 1,
  props: [...bikeFrame(), { shape: 'cylinder', size: [2, 0.4], at: [0, 2.7, 5], material: 'dark' }, link([0, 0.4, 4.4], [0, 11.3, 4.5], 'dark', 0.26), handle(5.4)],
  view: { az: 64 },
})
