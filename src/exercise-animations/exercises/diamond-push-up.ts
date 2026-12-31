import { exercise, PLANK, rep } from '../engine/kit'

export default exercise({
  name: 'Diamond push-up',
  label: 'Pompe diamant',
  main: ['triceps', 'pectoraux'],
  help: ['deltoides', 'abdominaux'],
  start: { ...PLANK, arms: { hand: [0.72, 0.02, 4.7], elbow: [0.4, 0, -1], palm: 'down', fingers: [-0.6, 0, 1] } },
  ...rep({ y: 2.25, z: 0.95, tilt: 84, neck: [-4, 0, 0] }, { go: 2.1, hold: 0.4, back: 1.5 }),
  grip: -1,
  view: { az: 42, el: 15 },
})
