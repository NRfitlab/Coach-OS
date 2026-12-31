import { exercise, SUPINE, bench, hold } from '../engine/kit'

export default exercise({
  name: 'Thomas stretch',
  label: 'Étirement de Thomas',
  main: ['quadriceps'],
  help: [],
  start: { ...SUPINE, on: 4.6, z: 0, tilt: -92, bend: 16, neck: [14, 0, 0], legL: { hip: 118, bend: 122, abd: 0, point: 10 }, legR: { hip: 24, bend: 60, abd: 2, point: 20 }, armL: { hand: ['shinL', 0.4, -0.7, 0.95], elbow: [1, 0, 0], palm: [0, -0.7, 0.7], fingers: [-1, 0, 0] }, armR: { hand: ['shinL', 0.4, -0.5, 0.95], elbow: [1, 0, 0], palm: [0, -0.7, 0.7], fingers: [1, 0, 0] } },
  ...hold({ tilt: -96, legL: { hip: 140, bend: 142 }, bend: 4, neck: [4, 0, 0], legR: { hip: -8, bend: 72 } }),
  props: bench(4.6, -8.5, 0.6),
  view: { az: -66 },
})
