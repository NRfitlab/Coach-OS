import { exercise, BENT, BOTH, dumbbells, lift } from '../engine/kit'

export default exercise({
  name: 'Rear delt fly',
  label: 'Oiseau (élévation arrière)',
  main: ['deltoides'],
  help: ['hautdos'],
  start: { ...BENT, tilt: 72, arms: { up: 70, plane: 2, turn: -90, bend: 20, thumb: 'fwd' } },
  ...lift({ arms: { up: 86, plane: 84, turn: 0, bend: 20, thumb: 'fwd' } }),
  grip: 1,
  props: dumbbells(BOTH, 0.5),
  view: { az: 30 },
})
