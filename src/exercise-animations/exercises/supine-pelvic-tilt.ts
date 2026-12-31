import { exercise, SUPINE_BENT, lift } from '../engine/kit'

export default exercise({
  name: 'Supine pelvic tilt',
  label: 'Bascule du bassin allongé',
  main: ['abdominaux', 'erecteurs'],
  help: ['fessiers'],
  start: { ...SUPINE_BENT, tilt: -80, bend: -12 },
  ...lift({ tilt: -103, bend: 14 }, { hold: 1.2, rest: 0.6 }),
  view: { az: 80, el: 4 },
})
