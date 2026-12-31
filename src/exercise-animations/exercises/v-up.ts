import { exercise, SUPINE, lift } from '../engine/kit'

export default exercise({
  name: 'V-up',
  label: 'V-up (relevé en V)',
  main: ['abdominaux'],
  help: ['quadriceps'],
  start: { ...SUPINE, z: 0, arms: { up: 174, plane: 0, bend: 4 }, legs: { hip: 0, bend: 3, point: 45, abd: 0 } },
  ...lift({ tilt: -58, bend: 34, neck: [10, 0, 0], arms: { up: 100, bend: 3 }, legs: { hip: 86, bend: 4, point: 45 } }, { hold: 0.4, go: 1.3 }),
  view: { az: 78 },
})
