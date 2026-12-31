import { exercise, SUPINE_BENT, hold } from '../engine/kit'

export default exercise({
  name: 'Hamstring heel dig isometric',
  label: 'Contraction isométrique des ischio-jambiers, talon au sol',
  main: ['ischios'],
  help: ['fessiers'],
  start: { ...SUPINE_BENT, legL: { heel: -14 } },
  ...hold({ legL: { heel: -22 } }, { go: 0.7, back: 0.7, hold: 2.8 }),
  view: { az: 74 },
})
