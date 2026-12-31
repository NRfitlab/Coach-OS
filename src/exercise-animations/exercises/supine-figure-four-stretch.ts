import { exercise, SUPINE, hold } from '../engine/kit'

export default exercise({
  name: 'Supine figure-four stretch',
  label: 'Figure 4 allongé',
  main: ['fessiers'],
  help: [],
  start: { ...SUPINE, z: 0, tilt: -92, legR: { hip: 88, bend: 104, abd: 0, point: 10 }, legL: { ankle: ['thighR', 0.5, -3.7, 1.15], knee: [1, -0.1, 0.5], point: 0 }, arms: { hand: ['thighR', 0.5, -2.2, -1.1], elbow: [1, 0.5, 0] } },
  ...hold({ tilt: -97, legR: { hip: 114, bend: 116 } }),
  view: { az: 62, el: 12 },
})
