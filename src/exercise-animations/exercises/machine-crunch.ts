import { block, exercise, handle, lift, link, pad } from '../engine/kit'

export default exercise({
  name: 'Machine crunch',
  label: 'Crunch à la machine',
  main: ['abdominaux'],
  help: ['obliques'],
  start: { y: 5.6, z: 0, tilt: -4, neck: [6, 0, 0], legs: { foot: [1.4, 3.7], yaw: 6 }, arms: { hand: ['chest', 2, 3.3, 2.9], elbow: [0.35, -1, 0.3], thumb: 'in' } },
  ...lift({ tilt: 6, bend: 58, neck: [14, 0, 0] }, { go: 1.4, hold: 0.7, back: 2.3 }),
  grip: 1,
  props: [pad(['pelvis', 0, 0, 0], [3, 2.4, 0.5], [0, 0.9, -1.35]), pad(['chest', 0, 0, 0], [3.4, 1.5, 0.7], [0, 0.7, -1.2]), { shape: 'box', size: [0.35, 3.1, 0.35], at: ['chest', 1.95, 1.9, -0.7], material: 'dark' }, { shape: 'box', size: [0.35, 3.1, 0.35], at: ['chest', -1.95, 1.9, -0.7], material: 'dark' }, handle(1, 'handL'), handle(1, 'handR'), link(['chest', 1.95, 3.4, -0.7], 'handL', 'dark', 0.14), link(['chest', -1.95, 3.4, -0.7], 'handR', 'dark', 0.14), link(['chest', 1.95, 0.5, -0.8], [2.4, 6.4, -1.2], 'dark', 0.16), link(['chest', -1.95, 0.5, -0.8], [-2.4, 6.4, -1.2], 'dark', 0.16), { shape: 'cylinder', size: [0.7, 0.4], at: [2.6, 6.4, -1.2], material: 'dark' }, { shape: 'cylinder', size: [0.7, 0.4], at: [-2.6, 6.4, -1.2], material: 'dark' }, block(3.6, 0.7, 3.4, 0, 0.5, 3.9), block(0.8, 3.9, 1.6, 0, 0, 0, 'dark'), block(5.6, 0.4, 0.5, 0, -1.7, 5.6, 'dark'), block(0.5, 5.6, 0.5, 0, -1.7, 0, 'dark'), { shape: 'cylinder', size: [0.4, 4], at: [0, 1.9, 4.85], material: 'pad' }],
  view: { az: 64 },
})
