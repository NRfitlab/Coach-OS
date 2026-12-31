import { exercise, PLANK, floor, rep } from '../engine/kit'

export default exercise({
  name: 'Push-up',
  label: 'Pompe',
  main: ['pectoraux', 'triceps'],
  help: ['deltoides', 'abdominaux'],
  start: { ...PLANK, arms: floor(2.5, 4.9, [0.75, 0, -1]) },
  ...rep({ y: 2.1, z: 0.95, tilt: 85, neck: [-4, 0, 0] }, { go: 1.9, hold: 0.4, back: 1.3 }),
  grip: -1,
  view: { az: 66, el: 9 },
})
