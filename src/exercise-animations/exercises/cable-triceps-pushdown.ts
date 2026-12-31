import { exercise, STAND, cable, handle, lift } from '../engine/kit'

export default exercise({
  name: 'Cable triceps pushdown',
  label: 'Extension triceps à la poulie haute',
  main: ['triceps'],
  help: [],
  start: { ...STAND, y: 9, z: -0.5, tilt: 12, arms: { up: 16, plane: 10, turn: 6, bend: 112, thumb: 'in' } },
  ...lift({ arms: { up: 20, plane: 10, bend: 8 } }),
  grip: 1,
  props: [...cable([0, 19.5, 4.6]), handle(4.4)],
  view: { az: 58 },
})
