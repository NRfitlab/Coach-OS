import { exercise, handle, link, pad, rep } from '../engine/kit'

export default exercise({
  name: 'Leg press',
  label: 'Presse à cuisses',
  main: ['quadriceps', 'fessiers'],
  help: ['adducteurs'],
  start: { y: 2.7, z: 0, tilt: -52, neck: [16, 0, 0], legs: { foot: [1.5, 7.2], h: 8.8, yaw: 6, heel: -135, knee: [0.3, 1, -1] }, arms: { hand: [2.2, 2.3, 0.4], elbow: [1, 0, -1], thumb: 'fwd' } },
  ...rep({ legs: { foot: [1.5, 4.6], h: 6.2 } }),
  grip: 1,
  props: [pad(['chest', 0, 0, 0], [3.4, 6.6, 0.6], [0, -1.6, -1.15]), pad(['pelvis', 0, 0, 0], [3.4, 0.6, 2.6], [0, -1.6, 0.2], [30, 0, 0]), pad('feet', [5.6, 0.4, 4.4], [0, -0.95, 0.6]), { ...link([3.05, 0.4, -1], [3.05, 9.5, 8.1], 'steel', 0.16), background: true }, { ...link([-3.05, 0.4, -1], [-3.05, 9.5, 8.1], 'steel', 0.16), background: true }, handle(0.9, 'handL'), handle(0.9, 'handR')],
  view: { az: 72 },
})
