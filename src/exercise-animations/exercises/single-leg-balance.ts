import { exercise, ON_HIPS, STAND, hold } from '../engine/kit'

export default exercise({
  name: 'Single-leg balance',
  label: 'Équilibre sur une jambe',
  main: ['fessiers', 'mollets'],
  help: [],
  start: { ...STAND, armL: ON_HIPS, armR: ON_HIPS },
  ...hold({ legL: { foot: [0.5, 0], yaw: 4 }, y: 9.1, legR: { hip: 48, bend: 78, abd: 0, point: 10 } }, { hold: 3.4 }),
  view: { az: 30 },
})
