import { exercise, STAND, dumbbells, lift } from '../engine/kit'

export default exercise({
  name: 'Dumbbell curl',
  label: 'Curl haltères',
  main: ['biceps'],
  help: ['avantbras'],
  start: { ...STAND, arms: { up: 14, plane: 40, turn: 4, bend: 8, thumb: [0.99, 0.14, -0.08], still: true } },
  ...lift({ arms: { bend: 130 } }),
  grip: 1,
  props: dumbbells(),
})
