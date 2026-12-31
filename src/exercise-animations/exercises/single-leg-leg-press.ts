import { exercise, handle, link, pad, rep } from '../engine/kit'

export default exercise({
  name: 'Single-leg leg press',
  label: 'Presse à cuisses unilatérale',
  main: ['quadriceps', 'fessiers'],
  help: ['ischios'],
  start: { y: 2.7, z: 0, tilt: -52, neck: [16, 0, 0], legL: { foot: [1.1, 7.2], h: 8.8, yaw: 6, heel: -135, knee: [0.3, 1, -1] }, legR: { foot: [2.4, 3.4], yaw: 20 }, arms: { hand: [2.2, 2.3, 0.4], elbow: [1, 0, -1], thumb: 'fwd' } },
  ...rep({ legL: { foot: [1.1, 4.6], h: 6.2 } }),
  grip: 1,
  props: [pad(['chest', 0, 0, 0], [3.4, 6.6, 0.6], [0, -1.6, -1.15]), pad(['pelvis', 0, 0, 0], [3.4, 0.6, 2.6], [0, -1.6, 0.2], [30, 0, 0]), pad(['footL', 0, 0, 0], [3.2, 0.4, 3.8], [0, -0.95, 0.7]), { ...link([3.05, 0.4, -1], [3.05, 9.5, 8.1], 'steel', 0.16), background: true }, { ...link([-3.05, 0.4, -1], [-3.05, 9.5, 8.1], 'steel', 0.16), background: true }, handle(0.9, 'handL'), handle(0.9, 'handR')],
  view: { az: 72 },
})
