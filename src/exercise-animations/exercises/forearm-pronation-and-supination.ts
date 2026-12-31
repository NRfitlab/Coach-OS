import { exercise, RELAX, STAND, sway } from '../engine/kit'

export default exercise({
  name: 'Forearm pronation and supination',
  label: 'Pronation et supination de l’avant-bras',
  main: ['avantbras'],
  help: ['biceps'],
  start: { ...STAND, armR: { up: 6, plane: 40, bend: 90, turn: 0, thumb: 'up' }, armL: RELAX },
  ...sway({ armR: { up: 6, plane: 40, bend: 90, turn: 0, thumb: [1, 0.05, 0] } }, { armR: { up: 6, plane: 40, bend: 90, turn: 0, thumb: [-1, 0.05, 0] } }, 1.4, 0.4),
  grip: 0.5,
  view: { az: -28, on: ['chest', -1.4, -0.9, 1], half: 4.6 },
})
