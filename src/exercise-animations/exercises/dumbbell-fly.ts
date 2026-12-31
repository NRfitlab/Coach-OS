import { bench, dumbbells, exercise, ON_BENCH, rep } from '../engine/kit'

export default exercise({
  name: 'Dumbbell fly',
  label: 'Écarté couché aux haltères',
  main: ['pectoraux'],
  help: ['deltoides'],
  start: { ...ON_BENCH, arms: { hand: [0.95, 11.1, -4.5], elbow: [1, 0, 0.5], thumb: 'back', flex: 22, arc: true } },
  ...rep({ arms: { hand: [6.6, 6.3, -4.4], elbow: [0.5, -1, 0.5] } }, { rest: 0.7, go: 2.3, hold: 0.4, back: 1.6 }),
  grip: 1,
  props: [...dumbbells(), ...bench()],
  view: { az: 22, el: 18 },
})
