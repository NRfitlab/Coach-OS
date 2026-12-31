import { exercise, DOWN_DOG, sides } from '../engine/kit'

export default exercise({
  name: 'Downward dog pedaling',
  label: 'Chien tête en bas, pédalage',
  main: ['mollets', 'ischios'],
  help: ['hautdos'],
  start: { ...DOWN_DOG, legs: { ...DOWN_DOG.legs, knee: [0, 0, 1] } },
  ...sides({ tilt: 126, legR: { heel: 36, knee: [0, 0, 1] }, legL: { heel: 0 } }, { go: 0.9, hold: 0.4, back: 0.9, rest: 0.05 }),
  grip: -1,
  view: { az: 74 },
})
