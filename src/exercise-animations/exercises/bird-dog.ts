import { exercise, QUAD, sides } from '../engine/kit'

export default exercise({
  name: 'Bird dog',
  label: 'Bird dog',
  main: ['erecteurs', 'fessiers'],
  help: ['abdominaux'],
  start: QUAD,
  ...sides({ pin: ['shinL', 1.1, 0.55, 0], armL: { up: 174, plane: 4, bend: 4 }, legR: { hip: 0, bend: 3, point: 20 }, neck: [-4, 0, 0] }, { hold: 1.1 }),
  view: { az: 66 },
})
