import { exercise, OVERHEAD_FACE, OVERHEAD_START, OVERHEAD_TOP, barbell, pressBar } from '../engine/kit'

export default exercise({
  name: 'Push press',
  label: 'Développé poussé (push press)',
  main: ['deltoides', 'triceps'],
  help: ['quadriceps'],
  start: OVERHEAD_START,
  rest: 0.8,
  steps: [
    // flexion courte et verticale, puis les jambes lancent la barre et les bras enchaînent sans seconde flexion
    { to: { y: 8.2, arms: { hand: [2.8, 13.55, 1.05] } }, in: 0.32, effort: 0.5 },
    { to: { ...OVERHEAD_FACE, y: 9.6, legs: { heel: 14 }, arms: pressBar(16.4) }, in: 0.24, ease: 'push' },
    { to: { ...OVERHEAD_TOP, y: 9.42, legs: { heel: 0 }, arms: pressBar(20.15) }, in: 0.32, hold: 0.8, ease: 'land' },
    { to: OVERHEAD_FACE, in: 1, ease: 'push', effort: 0.4 },
    { in: 0.8, ease: 'land' },
  ],
  grip: 1,
  props: barbell(),
  view: { az: 48 },
})
