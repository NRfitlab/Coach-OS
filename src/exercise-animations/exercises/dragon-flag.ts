import { bench, exercise, rep } from '../engine/kit'
import type { Arm } from '../engine/types'

const arms: Arm = { hand: [2.1, 3.95, -8.2], elbow: [0.5, 1, -0.2], thumb: 'in' }

export default exercise({
  name: 'Dragon flag',
  label: 'Dragon flag',
  main: ['abdominaux'],
  help: ['obliques', 'dorsaux'],
  // tout le corps pivote d'un bloc sur le haut du dos ; la nuque ne porte rien
  start: { pin: ['chest', 0, 5.3, -4.6], tilt: -168, bend: 32, neck: [40, 0, 0], legs: { hip: 0, bend: 0, abd: 0, point: 45 }, arms },
  // en bas, le dos et les fessiers se posent sur le banc
  ...rep({ pin: ['chest', 0, 4.73, -4.6], tilt: -90, bend: -6, neck: [6, 0, 0], legs: { hip: 2 } }, { rest: 0.6, go: 3, hold: 0.5, back: 1.9 }),
  grip: 1,
  props: bench(4.3, -8.6, 2.2),
  view: { az: 78 },
})
