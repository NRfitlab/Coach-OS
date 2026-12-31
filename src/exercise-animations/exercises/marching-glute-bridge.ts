import { exercise, SUPINE_BENT, sides } from '../engine/kit'

export default exercise({
  name: 'Marching glute bridge',
  label: 'Pont fessier avec marche',
  main: ['fessiers', 'abdominaux'],
  help: ['ischios'],
  start: { ...SUPINE_BENT, on: undefined, tilt: -117, neck: [27, 0, 0], pin: ['neck', 0, 1.05, -5.6] },
  ...sides({ legL: { hip: 92, bend: 100, abd: 0, point: 0 } }, { hold: 0.6 }),
  view: { az: 70 },
})
