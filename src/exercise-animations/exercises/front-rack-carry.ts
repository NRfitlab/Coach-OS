import { exercise, BOTH, KB_RACK, KB_SWING, gait, kettlebells } from '../engine/kit'

export default exercise({
  name: 'Front-rack carry',
  label: 'Marche en position rack',
  main: ['abdominaux', 'hautdos'],
  help: ['quadriceps', 'avantbras'],
  ...gait({ step: 3.8, seconds: 1.5, tilt: -1, arms: KB_RACK }),
  grip: 1,
  props: kettlebells(BOTH, 0.85, { swing: [KB_SWING] }),
  view: { az: 46 },
})
