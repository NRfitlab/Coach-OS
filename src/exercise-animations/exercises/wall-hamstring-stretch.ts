import { exercise, SUPINE, hold, wall } from '../engine/kit'

export default exercise({
  name: 'Wall hamstring stretch',
  label: 'Ischio-jambiers au mur',
  main: ['ischios'],
  help: [],
  start: { ...SUPINE, z: 0, legs: { hip: 104, bend: 30, abd: 2, point: 0 } },
  ...hold({ legs: { hip: 85, bend: 3 } }, { hold: 3.4 }),
  props: wall(1.75, 8),
  view: { az: 72 },
})
