import { exercise, ON_BENCH, barbell, bench, rep } from '../engine/kit'

export default exercise({
  name: 'Skull crusher',
  label: 'Barre au front (skull crusher)',
  main: ['triceps'],
  help: [],
  start: { ...ON_BENCH, arms: { up: 84, plane: -4, turn: -11, bend: 6, thumb: 'in', still: true } },
  ...rep({ arms: { bend: 112 } }, { go: 1.9, hold: 0.5, back: 1.4 }),
  grip: 1,
  props: [...barbell('hands', { plate: 1.3, length: 13 }), ...bench()],
  view: { az: 66, el: 10 },
})
