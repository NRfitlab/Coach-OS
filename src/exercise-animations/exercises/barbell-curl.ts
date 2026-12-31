import { exercise, STAND, barbell, lift } from '../engine/kit'

export default exercise({
  name: 'Barbell curl',
  label: 'Curl barre',
  main: ['biceps'],
  help: ['avantbras'],
  start: { ...STAND, arms: { up: 12, plane: 8, bend: 8, thumb: 'out', still: true } },
  ...lift({ arms: { bend: 130 } }),
  grip: 1,
  props: barbell('hands', { plate: 1.5, length: 15 }),
  view: { az: 48 },
})
