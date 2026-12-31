import { exercise, PRONE, lift } from '../engine/kit'

export default exercise({
  name: 'Prone hip internal rotation',
  label: 'Rotation interne de hanche sur le ventre',
  main: ['fessiers'],
  help: [],
  start: { ...PRONE, legs: { hip: 0, bend: 90, abd: 4, rot: 0, point: 0 } },
  ...lift({ legs: { rot: -40 } }, { hold: 1.2, go: 1.5 }),
  view: { az: 150, el: 22 },
})
