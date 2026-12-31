import { exercise, STAND, cable, handle, lift } from '../engine/kit'

export default exercise({
  name: 'Cable curl',
  label: 'Curl à la poulie',
  main: ['biceps'],
  help: [],
  start: { ...STAND, z: -0.5, arms: { up: 12, plane: 8, bend: 10, thumb: 'out', still: true } },
  ...lift({ arms: { bend: 128 } }),
  grip: 1,
  props: [...cable([0, 1.2, 6]), handle(5)],
  view: { az: 58 },
})
