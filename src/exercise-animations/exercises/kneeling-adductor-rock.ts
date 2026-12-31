import { exercise, QUAD, lift } from '../engine/kit'

export default exercise({
  name: 'Kneeling adductor rock',
  label: 'Bascule des adducteurs à genoux',
  main: ['adducteurs'],
  help: ['fessiers'],
  start: { ...QUAD, pin: ['shinR', -1.1, 0.55, 0], legL: { foot: [7.6, -0.4], yaw: 20, knee: [0, 1, 0.3] } },
  ...lift({ tilt: 88, neck: [-8, 0, 0], legR: { hip: 122, bend: 124, abd: 0, point: 70 }, legL: { foot: [7.6, -0.4], yaw: 20 } }, { hold: 0.9 }),
  grip: -1,
  view: { az: 38, el: 12 },
})
