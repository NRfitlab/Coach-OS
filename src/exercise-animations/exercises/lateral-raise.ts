import { exercise, BOTH, STAND, dumbbells, lift } from '../engine/kit'

export default exercise({
  name: 'Lateral raise',
  label: 'Élévation latérale',
  main: ['deltoides'],
  help: [],
  start: { ...STAND, tilt: 5, arms: { up: 8, plane: 72, bend: 14, thumb: 'fwd' } },
  ...lift({ arms: { up: 88, plane: 78, bend: 14 } }),
  grip: 1,
  props: dumbbells(BOTH, 0.5),
  view: { az: 22 },
})
