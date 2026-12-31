import { exercise, SUPINE_BENT } from '../engine/kit'

export default exercise({
  name: 'Posterior tilt glute bridge',
  label: 'Pont fessier avec bascule du bassin',
  main: ['fessiers'],
  help: ['ischios', 'abdominaux'],
  start: { ...SUPINE_BENT, tilt: -84, bend: -6 },
  rest: 0.5,
  steps: [{ to: { tilt: -104, bend: 15 }, in: 0.9, hold: 0.5, effort: 0.5 }, { to: { tilt: -118, bend: 4, neck: [26, 0, 0], pin: ['neck', 0, 1.05, -5.6] }, in: 1.5, hold: 2 }, { to: { tilt: -104, bend: 15 }, in: 1.4, hold: 0.2, effort: 0.4 }, { in: 0.8 }],
  view: { az: 76 },
})
