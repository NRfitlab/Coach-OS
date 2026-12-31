import { exercise, HALF_KNEEL, ON_HIPS, lift, wall } from '../engine/kit'

export default exercise({
  name: 'Half-kneeling ankle dorsiflexion rock',
  label: 'Bascule de cheville à demi-genou',
  main: ['mollets'],
  help: [],
  start: { ...HALF_KNEEL, z: 0, y: 4.95, pin: undefined, legR: { ankle: [1.1, 0.6, -4.4], knee: [0, -0.4, 1], point: 78 }, legL: { foot: [1.1, 2.9], yaw: 0 }, armL: { hand: ['thighL', 0, -3.6, 1], elbow: [1, 0.3, 0] }, armR: ON_HIPS },
  ...lift({ y: 4.5, z: 1.9, tilt: 4 }, { hold: 0.7, go: 1.4, back: 1.4 }),
  props: wall(6.6, 7),
  view: { az: 76 },
})
