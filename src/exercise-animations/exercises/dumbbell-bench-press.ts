import { exercise, ON_BENCH, bench, dumbbells, track } from '../engine/kit'

/** Les haltères s'écartent avec les coudes puis se rapprochent en haut : l'avant-bras reste vertical et l'haltère au-dessus de lui. */
const at = (x: number, y: number, z: number, elbow: readonly [number, number, number]) => ({ hand: [x, y, z], elbow, thumb: 'in' }) as const

export default exercise({
  name: 'Dumbbell bench press',
  label: 'Développé couché aux haltères',
  main: ['pectoraux', 'triceps'],
  help: ['deltoides'],
  start: { ...ON_BENCH, arms: at(2.06, 11.54, -4.3, [0.79, -0.06, 0.62]) },
  ...track(11.54, [at(2.75, 11.22, -3.87, [0.81, -0.23, 0.55]), at(3.44, 10.4, -3.53, [0.77, -0.42, 0.47]), at(3.8, 9.22, -3.3, [0.67, -0.62, 0.4]), at(3.83, 8.07, -3.42, [0.56, -0.78, 0.28]), at(3.55, 7.36, -3.68, [0.47, -0.86, 0.21])]),
  grip: 1,
  props: [...dumbbells(), ...bench()],
  view: { az: 42, el: 14 },
})
