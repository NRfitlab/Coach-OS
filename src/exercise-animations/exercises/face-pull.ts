import { exercise, block, lift, link } from '../engine/kit'

export default exercise({
  name: 'Face pull',
  label: 'Tirage visage (face pull)',
  main: ['deltoides', 'hautdos'],
  help: [],
  start: { y: 8.8, tilt: -4, z: -0.4, legL: { foot: [1.2, 1.2], yaw: 6 }, legR: { foot: [1.2, -1.6], yaw: 8, heel: 10 }, arms: { hand: [0.5, 14.4, 5.4], elbow: [1, 0, -0.1], thumb: 'back' } },
  ...lift({ arms: { hand: [2.5, 15.4, 1.8], elbow: [1, -0.25, -0.5], thumb: 'back' } }),
  grip: 1,
  props: [{ ...link([0, 15, 12], [0, 14.9, 6.6], 'steel', 0.06), background: true }, link([0, 14.9, 6.6], 'handL', 'pad', 0.13), link([0, 14.9, 6.6], 'handR', 'pad', 0.13), { ...block(0.9, 21, 0.7, 0, 12.6, 0, 'dark'), background: true }],
  view: { az: 46 },
})
