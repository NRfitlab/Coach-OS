import { exercise, SUPINE_BENT, lift } from '../engine/kit'

export default exercise({
  name: 'Supine chin tuck',
  label: 'Rétraction du menton allongé',
  main: ['hautdos'],
  help: [],
  start: { ...SUPINE_BENT, neck: [2, 0, 0], chin: 0.45 },
  ...lift({ chin: -0.7 }, { hold: 1.8 }),
  view: { az: 80, el: 6, on: ['chest', 0, 1.4, 0], half: 4.4 },
})
