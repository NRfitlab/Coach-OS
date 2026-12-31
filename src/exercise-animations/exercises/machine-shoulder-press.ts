import { block, exercise, handle, lift, link, pad } from '../engine/kit'

export default exercise({
  name: 'Machine shoulder press',
  label: 'Développé épaules à la machine',
  main: ['deltoides'],
  help: ['triceps'],
  start: { y: 5.55, z: 0, tilt: -8, neck: [4, 0, 0], legs: { foot: [2, 3.8], yaw: 14 }, arms: { hand: [3.3, 11.3, 1], elbow: [0.6, -1, 0.3], thumb: 'in' } },
  ...lift({ arms: { hand: [2.7, 16.78, 0.3], elbow: [1, -0.4, 0.3] } }, { go: 1.4, hold: 0.5, back: 2.2 }),
  grip: 1,
  props: [pad(['chest', 0, 0, 0], [3, 6.6, 0.6], [0, -1, -1.15]), block(3.2, 0.7, 3.2, 0, 0.6, 3.9), block(0.8, 3.9, 1.4, 0, 0, 0, 'dark'), handle(1.6, 'handL'), handle(1.6, 'handR'), ...(['handL', 'handR'] as const).map((h, i) => link([i ? -4.3 : 4.3, 10, -5.6], h, 'dark', 0.17)), block(9.2, 0.5, 0.5, 0, -5.6, 9.7, 'dark'), block(0.6, 10, 0.6, 0, -5.6, 0, 'dark'), { shape: 'cylinder', size: [1.5, 0.5], at: [4.3, 10, -5.6], material: 'dark' }, { shape: 'cylinder', size: [1.5, 0.5], at: [-4.3, 10, -5.6], material: 'dark' }],
  view: { az: 48 },
})
