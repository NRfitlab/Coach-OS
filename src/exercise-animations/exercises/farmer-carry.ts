import { exercise, AT_SIDES, BOTH, gait, kettlebells } from '../engine/kit'

export default exercise({
  name: 'Farmer carry',
  label: 'Marche du fermier',
  main: ['avantbras', 'hautdos'],
  help: ['fessiers', 'abdominaux'],
  ...gait({ step: 3.8, seconds: 1.45, tilt: 1, arms: AT_SIDES }),
  grip: 1,
  props: kettlebells(BOTH, 1.05),
  view: { az: 46 },
})
