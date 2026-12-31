import { exercise, SUPINE_BENT, circle } from '../engine/kit'

export default exercise({
  name: 'Pelvic clock',
  label: 'Horloge pelvienne',
  main: ['abdominaux', 'erecteurs'],
  help: ['obliques'],
  start: { ...SUPINE_BENT, tilt: -103, bend: 14 },
  ...circle((c, s) => ({ tilt: -91 - 12 * c, bend: 1 + 13 * c, roll: 5 * s, side: -7 * s }), 5),
  view: { az: 58, el: 12 },
})
