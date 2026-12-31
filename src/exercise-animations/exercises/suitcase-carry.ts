import { exercise, AT_SIDES, gait, kettlebells } from '../engine/kit'

export default exercise({
  name: 'Suitcase carry',
  label: 'Marche de la valise',
  main: ['obliques', 'avantbras'],
  help: ['hautdos', 'fessiers'],
  ...gait({ step: 3.8, seconds: 1.5, tilt: 0, pose: { armL: AT_SIDES }, swing: 12 }),
  grip: 1,
  props: kettlebells(['handL'], 1.05),
  view: { az: 46 },
})
