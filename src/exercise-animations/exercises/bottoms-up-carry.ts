import { exercise, gait, kettlebells } from '../engine/kit'

export default exercise({
  name: 'Bottoms-up carry',
  label: 'Marche kettlebell inversé',
  main: ['avantbras', 'deltoides'],
  help: ['abdominaux', 'obliques'],
  ...gait({ step: 3.4, seconds: 1.6, tilt: 0, pose: { armL: { up: 82, plane: 8, turn: 8, bend: 98, thumb: 'back' } }, swing: 12 }),
  grip: 1,
  props: kettlebells(['handL'], 0.78, { swing: [0] }),
  view: { az: 66 },
})
