import { exercise, PRONE, lift } from '../engine/kit'

export default exercise({
  name: 'Prone active knee flexion',
  label: 'Flexion active du genou sur le ventre',
  main: ['ischios'],
  help: [],
  start: { ...PRONE, legs: { hip: 0, bend: 0, abd: 3, point: 60 } },
  ...lift({ legL: { hip: 0, bend: 122, abd: 3, point: 10 } }, { hold: 1 }),
  view: { az: 72 },
})
