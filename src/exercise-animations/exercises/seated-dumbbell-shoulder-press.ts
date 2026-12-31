import { exercise, SITTING, bench, dumbbells, lift, pad } from '../engine/kit'

export default exercise({
  name: 'Seated dumbbell shoulder press',
  label: 'Développé épaules assis aux haltères',
  main: ['deltoides'],
  help: ['triceps'],
  start: { ...SITTING, tilt: -4, legs: { foot: [2, 3.9], yaw: 12 }, arms: { hand: [3.6, 11.9, 0.2], elbow: [0.7, -1, 0.15], thumb: 'in' } },
  ...lift({ arms: { hand: [2.1, 16.93, 0.1], elbow: [1, -0.2, 0.2] } }),
  grip: 1,
  props: [...dumbbells(), ...bench(4.6, -2.4, 2.4), pad(['chest', 0, 0, 0], [2.9, 6, 0.6], [0, -1, -1.15])],
  view: { az: 38 },
})
