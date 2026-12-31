import { block, exercise, lift, link, pad } from '../engine/kit'

export default exercise({
  name: 'Machine fly',
  label: 'Pec deck (écarté à la machine)',
  main: ['pectoraux'],
  help: ['deltoides'],
  start: { y: 5.6, z: 0, tilt: -4, neck: [2, 0, 0], legs: { foot: [2, 3.8], yaw: 14 }, arms: { hand: ['chest', 5.9, 0.4, 0.9], elbow: [0.5, -0.4, -1], thumb: 'up', flex: 24, arc: true } },
  ...lift({ arms: { hand: ['chest', 0.45, 0.2, 5.1], elbow: [1, -0.3, 0] } }, { go: 1.4, hold: 0.7, back: 2.3 }),
  grip: 1,
  props: [pad(['chest', 0, 0, 0], [2.4, 6.6, 0.6], [0, -1.2, -1.15]), block(3.2, 0.7, 3.2, 0, 0.6, 3.9), block(0.8, 3.9, 1.4, 0, 0, 0, 'dark'), ...(['handL', 'handR'] as const).flatMap((h, i) => [{ shape: 'cylinder' as const, size: [0.16, 2.6], at: h, rotate: [0, 0, 90] as const, offset: [0, 0.6, 0] as const, level: true, material: 'steel' as const }, link([i ? -2 : 2, 14.4, -0.9], h, 'dark', 0.16)]), { ...block(5, 0.5, 0.6, 0, -1.4, 14.3, 'dark'), background: true }, { ...block(0.7, 14.3, 0.6, 0, -2.3, 0, 'dark'), background: true }],
  view: { az: 26, el: 14 },
})
