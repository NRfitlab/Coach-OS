import { BOTH, dumbbells, exercise, lift, STAND } from '../engine/kit'

export default exercise({
  name: 'Front raise',
  label: 'Élévation frontale',
  main: ['deltoides'],
  help: ['pectoraux'],
  start: { ...STAND, tilt: 1, arms: { up: 13, plane: 4, bend: 10, turn: -20, thumb: 'in' } },
  ...lift({ arms: { up: 90, plane: 4, bend: 8, turn: -20 } }, { go: 1.4, hold: 0.5, back: 2.1 }),
  grip: 1, props: dumbbells(BOTH, 0.5),
  view: { az: 58 },
})
