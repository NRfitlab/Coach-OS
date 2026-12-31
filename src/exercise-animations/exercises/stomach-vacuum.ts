import { exercise, hold, QUAD } from '../engine/kit'

export default exercise({
  name: 'Stomach vacuum',
  label: 'Vacuum abdominal',
  main: ['abdominaux'],
  help: [],
  start: QUAD,
  // ventre relâché, puis aspiré : le dos ne bouge pas
  vacuum: true,
  ...hold({ bend: 0 }, { go: 2, hold: 3, back: 1.6 }),
  grip: -1,
  view: { az: 78, el: 4, on: ['waist', 0, -0.4, 0], half: 5 },
})
