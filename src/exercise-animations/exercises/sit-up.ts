import { crossed, exercise, SUPINE_BENT } from '../engine/kit'

export default exercise({
  name: 'Sit-up',
  label: 'Relevé de buste (sit-up)',
  main: ['abdominaux'],
  help: ['quadriceps', 'obliques'],
  start: { ...SUPINE_BENT, on: undefined, y: 1.1, arms: crossed(-90) },
  rest: 0.7,
  // la tête et les épaules partent d'abord, le bassin bascule ensuite
  steps: [{ to: { tilt: -84, bend: 40, neck: [16, 0, 0], arms: crossed(-50) }, in: 0.7, effort: 0.7 }, { to: { tilt: -31, bend: 24, neck: [6, 0, 0], arms: { ...crossed(-26), elbow: [1, -0.25, 0.7] } }, in: 1, hold: 0.5 }, { to: { tilt: -76, bend: 40, neck: [16, 0, 0], arms: crossed(-42) }, in: 1.3, effort: 0.6 }, { in: 0.8, effort: 0.3 }],
  view: { az: 76, el: 8 },
})
