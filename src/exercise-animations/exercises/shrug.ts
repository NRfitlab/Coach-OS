import { BOTH, dumbbells, exercise, lift, STAND } from '../engine/kit'

export default exercise({
  name: 'Shrug',
  label: 'Haussement d’épaules (shrug)',
  main: ['hautdos'],
  help: ['avantbras'],
  start: { ...STAND, shrug: -4, arms: { hang: [0.8], thumb: 'fwd' } },
  ...lift({ shrug: 16 }, { go: 0.9, hold: 0.9, back: 1.7 }),
  grip: 1, load: 0.3, props: dumbbells(BOTH, 0.85),
  view: { az: 152 },
})
