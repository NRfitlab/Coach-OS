import { exercise, RELAX, STAND, lift } from '../engine/kit'

export default exercise({
  name: 'Active elbow flexion and extension',
  label: 'Flexion et extension actives du coude',
  main: ['biceps'],
  help: ['avantbras'],
  start: { ...STAND, armR: { up: 10, plane: 40, bend: 4, turn: 8, thumb: [0.98, 0.09, -0.15], still: true }, armL: RELAX },
  ...lift({ armR: { bend: 138 } }),
  view: { az: -30 },
})
