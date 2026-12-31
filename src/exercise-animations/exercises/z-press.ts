import { exercise, BAR_PRESS, PAST_FACE, barbell } from '../engine/kit'

// La barre monte et descend sur une seule verticale : seule sa hauteur change.
const over = (y: number) => [2.8, y, 1.12] as const

export default exercise({
  name: 'Z press',
  label: 'Z press (développé assis au sol)',
  main: ['deltoides'],
  help: ['triceps', 'abdominaux'],
  start: { y: 1.1, z: 0, tilt: 0, legs: { hip: 88, abd: 24, bend: 4, point: -2 }, neck: [-16, 0, 0], arms: { ...BAR_PRESS, hand: over(6.42) } },
  rest: 0.9,
  steps: [
    // la tête recule pour laisser passer la barre, puis revient sous elle
    { to: { tilt: -7, legs: { hip: 81 }, neck: [-30, 0, 0], arms: { ...PAST_FACE, hand: over(8.6) } }, in: 0.6, ease: 'push' },
    { to: { tilt: 2, legs: { hip: 90 }, neck: [0, 0, 0], arms: { ...PAST_FACE, hand: over(11.7) } }, in: 0.9, hold: 0.8, ease: 'land' },
    { to: { tilt: -7, legs: { hip: 81 }, neck: [-30, 0, 0], arms: { ...PAST_FACE, hand: over(8.6) } }, in: 1.3, ease: 'push' },
    { in: 0.9, ease: 'land' },
  ],
  grip: 1,
  props: barbell(),
  view: { az: 46 },
})
