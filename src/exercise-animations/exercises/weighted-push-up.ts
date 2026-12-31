import { exercise, PLANK, floor, rep } from '../engine/kit'

export default exercise({
  name: 'Weighted push-up',
  label: 'Pompe lestée',
  main: ['pectoraux', 'triceps'],
  help: ['deltoides', 'abdominaux'],
  start: { ...PLANK, arms: floor(2.5, 4.9, [0.75, 0, -1]) },
  ...rep({ y: 2.1, z: 0.95, tilt: 85, neck: [-4, 0, 0] }, { go: 2, hold: 0.4, back: 1.5 }),
  grip: -1,
  props: [{ shape: 'cylinder', size: [1.7, 0.45], at: ['chest', 0, 0, 0], offset: [0, -0.5, -0.85], rotate: [0, 90, 0], material: 'dark' }],
  view: { az: 66, el: 9 },
})
