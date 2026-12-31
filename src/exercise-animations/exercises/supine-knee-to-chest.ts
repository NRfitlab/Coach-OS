import { exercise, SUPINE, hold } from '../engine/kit'

export default exercise({
  name: 'Supine knee-to-chest',
  label: 'Genou à la poitrine allongé',
  main: ['fessiers'],
  help: ['erecteurs'],
  start: { ...SUPINE, z: 0, bend: 16, neck: [14, 0, 0], legR: { hip: 0, bend: 2, abd: 2 }, legL: { hip: 118, bend: 122, abd: 2, point: 10 }, armL: { hand: ['shinL', 0.4, -0.7, 0.95], elbow: [1, 0, 0], palm: [0, -0.7, 0.7], fingers: [-1, 0, 0] }, armR: { hand: ['shinL', 0.4, -0.5, 0.95], elbow: [1, 0, 0], palm: [0, -0.7, 0.7], fingers: [1, 0, 0] } },
  ...hold({ tilt: -95, legL: { hip: 141, bend: 142 }, bend: 4, neck: [4, 0, 0] }),
  view: { az: 66, el: 10 },
})
