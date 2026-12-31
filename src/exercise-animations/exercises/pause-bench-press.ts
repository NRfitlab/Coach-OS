import { barbell, bench, exercise, ON_BENCH, rep } from '../engine/kit'

export default exercise({
  name: 'Pause bench press',
  label: 'Développé couché avec pause',
  main: ['pectoraux', 'triceps'],
  help: ['deltoides'],
  start: { ...ON_BENCH, bend: -12, legs: { foot: [2.5, 2.1], yaw: 18, knee: [0.6, 1, 0.6] }, arms: { hand: [3.4, 11.4, -4.3], elbow: [1, -0.8, 0.5], thumb: 'in' } },
  // la barre reste immobile deux secondes et demie sur la poitrine
  ...rep({ arms: { hand: [3.4, 7.15, -3.2] } }, { rest: 0.8, go: 2.3, hold: 2.5, back: 1.2 }),
  grip: 1,
  props: [...barbell(), ...bench()],
  view: { az: 30, el: 18 },
})
