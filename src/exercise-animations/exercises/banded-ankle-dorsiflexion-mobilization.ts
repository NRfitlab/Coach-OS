import { exercise, HALF_KNEEL, ON_HIPS, block, lift, link } from '../engine/kit'

export default exercise({
  name: 'Banded ankle dorsiflexion mobilization',
  label: 'Mobilisation de cheville à la bande (glissement antérieur)',
  main: ['mollets'],
  help: [],
  start: { ...HALF_KNEEL, z: 0, y: 4.95, pin: undefined, legR: { ankle: [1.1, 0.6, -4.4], knee: [0, -0.4, 1], point: 78 }, legL: { foot: [1.1, 2.9], yaw: 0 }, armL: { hand: ['thighL', 0, -3.7, 1.3], elbow: [1, 0.3, 0] }, armR: ON_HIPS },
  ...lift({ y: 4.5, z: 1.9, tilt: 6 }, { hold: 0.7, go: 1.4, back: 1.4 }),
  props: [link(['footL', 0.45, 0.15, 0.1], [0.4, 0.4, -9]), link(['footL', -0.45, 0.15, 0.1], [0.2, 0.4, -9]), link(['footL', 0.45, 0.15, 0.25], ['footL', -0.45, 0.15, 0.25]), block(0.5, 5, 0.5, 0.3, -9.2, 0, 'dark')],
  view: { az: 66 },
})
