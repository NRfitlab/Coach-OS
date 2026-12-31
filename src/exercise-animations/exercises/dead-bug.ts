import { exercise, SUPINE, sides } from '../engine/kit'

export default exercise({
  name: 'Dead bug',
  label: 'Dead bug (insecte mort)',
  main: ['abdominaux'],
  help: [],
  start: { ...SUPINE, z: 0, legs: { hip: 92, bend: 90, abd: 2, point: 0 }, arms: { up: 92, plane: 0, bend: 3 } },
  ...sides({ legL: { hip: 12, bend: 6 }, armR: { up: 168 } }, { hold: 0.6 }),
  view: { az: 68, el: 10 },
})
