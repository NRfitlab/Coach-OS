import { exercise, SUPINE, hold } from '../engine/kit'

export default exercise({
  name: 'Hollow hold',
  label: 'Maintien en creux (hollow hold)',
  main: ['abdominaux'],
  help: ['quadriceps'],
  start: { ...SUPINE, z: 0, arms: { up: 172, plane: 0, bend: 4 }, legs: { hip: 0, bend: 3, point: 50, abd: 0 } },
  ...hold({ bend: 30, tilt: -84, neck: [16, 0, 0], legs: { hip: 28, bend: 2, point: 55, abd: 0 } }),
  view: { az: 78 },
})
