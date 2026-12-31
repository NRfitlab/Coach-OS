import { exercise, block, handle, through, link, pad } from '../engine/kit'

export default exercise({
  name: 'Machine chest press',
  label: 'Presse pectorale (machine)',
  main: ['pectoraux', 'triceps'],
  help: ['deltoides'],
  start: { y: 5.6, z: 0, tilt: -8, legs: { foot: [1.8, 3.9], yaw: 10 }, arms: { hand: ['chest', 2.7, 0.2, 2.1], elbow: [1, -0.45, -0.7], thumb: 'in' } },
  // les poignées décrivent l'arc de cercle du bras de la machine
  ...through({ arms: { hand: ['chest', 2.45, 0.1, 4.6] } }, { arms: { hand: ['chest', 2.2, 0.88, 6.85] } }, { rest: 0.9, go: 1.5, hold: 0.8, back: 2.2 }),
  grip: 1,
  props: [pad(['chest', 0, 0, 0], [3.2, 7, 0.7], [0, -0.6, -1.15]), block(3.2, 0.7, 4.2, 0, 0.8, 3.9), block(0.7, 3.9, 0.7, 0, 0.8, 0, 'dark'), handle(1.4, 'handL'), handle(1.4, 'handR'), ...[2.6, -2.6].map((x) => ({ ...link(x > 0 ? 'handL' : 'handR', [x * 1.35, 16, 1.9], 'steel', 0.17), length: 6.44 })), ...[3.51, -3.51].map((x) => block(0.4, 0.4, 5, x, -0.2, 15.8, 'dark')), { ...block(8, 0.4, 0.5, 0, -2.6, 15.8, 'dark'), background: true }, { ...block(0.6, 16, 0.6, 0, -2.8, 0, 'dark'), background: true }],
  view: { az: 50 },
})
