import { exercise, QUAD, sway } from '../engine/kit'

export default exercise({
  name: 'Quadruped side rock',
  label: 'Bascule latérale à quatre pattes',
  main: ['fessiers'],
  help: ['adducteurs', 'obliques'],
  start: QUAD,
  ...sway({ x: 1.6 }, { x: -1.6 }, 1.4, 0.4),
  grip: -1,
  view: { az: 24, el: 12 },
})
