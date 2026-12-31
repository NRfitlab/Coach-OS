import { exercise, STAND, dumbbells, lift } from '../engine/kit'

export default exercise({
  name: 'Hammer curl',
  label: 'Curl marteau',
  main: ['biceps', 'avantbras'],
  help: [],
  start: { ...STAND, arms: { up: 12, plane: 40, turn: 4, bend: 8, thumb: [0.04, 0.35, 1], still: true } },
  ...lift({ arms: { bend: 128, thumb: [-0.16, 0.6, -1] } }),
  grip: 1,
  props: dumbbells(),
})
