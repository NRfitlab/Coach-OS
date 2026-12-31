import { exercise, STAND, upright } from '../engine/kit'

// Coudes fixes : seul l'avant-bras bouge. Le bras tourne sur lui-même juste assez pour que les deux mains restent sur l'haltère.
const at = (bend: number, turn: number) => ({ arms: { bend, turn } })
const up = (inn: number) => ({ in: inn, via: true, ease: 'linear', effort: 0.6 }) as const

export default exercise({
  name: 'Overhead triceps extension',
  label: 'Extension triceps au-dessus de la tête',
  main: ['triceps'],
  help: [],
  start: { ...STAND, shape: { flat: 0, fist: 0.5 }, arms: { up: 170, plane: -60, bend: 132, turn: -156, still: true, fingers: [-0.3, 0, -1], palm: [-0.6, 0.8, 0] } },
  rest: 0.7,
  steps: [
    { to: at(105, -142.5), ...up(0.5) }, { to: at(78, -138), ...up(0.4) }, { to: at(50, -138), ...up(0.4) },
    { to: at(24, -149), in: 0.5, hold: 0.7, effort: 1 },
    { to: at(50, -138), ...up(0.6) }, { to: at(78, -138), ...up(0.5) }, { to: at(105, -142.5), ...up(0.5) }, { in: 0.6 },
  ],
  grip: -1,
  props: upright([0, -0.8, 0]),
  view: { az: 56 },
})
