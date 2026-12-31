import { exercise, lift, link } from '../engine/kit'

export default exercise({
  name: 'Trap bar deadlift',
  label: 'Soulevé de terre à la barre hexagonale',
  main: ['quadriceps', 'fessiers', 'ischios'],
  help: ['erecteurs', 'avantbras'],
  start: { y: 5.9, bar: 2.25, tilt: 44, legs: { foot: [1.2, 0], yaw: 6 }, arms: { hang: [2.8, 0.75], thumb: 'fwd' } },
  ...lift({ depth: 0, tilt: 0 }),
  grip: 1, load: 0.8,
  props: [...[1, -1].flatMap((m) => [link(['handL', 0, 0, 0], ['handL', 0, 0, 0], 'steel', 0.01), { shape: 'box' as const, size: [0.28, 0.28, 3.2], at: 'hands' as const, offset: [m * 2.8, 0, 0] as const, material: 'steel' as const, level: true }, { shape: 'box' as const, size: [3.4, 0.28, 0.28], at: 'hands' as const, offset: [m * 1.55, 0, 2.6] as const, rotate: [0, m * 21, 0] as const, material: 'steel' as const, level: true }, { shape: 'box' as const, size: [3.4, 0.28, 0.28], at: 'hands' as const, offset: [m * 1.55, 0, -2.6] as const, rotate: [0, -m * 21, 0] as const, material: 'steel' as const, level: true }, { shape: 'cylinder' as const, size: [0.25, 3.4], at: 'hands' as const, offset: [m * 5.2, 0, 0] as const, material: 'steel' as const, level: true }, { shape: 'cylinder' as const, size: [2.25, 0.5], at: 'hands' as const, offset: [m * 4.9, 0, 0] as const, material: 'dark' as const, level: true }])],
  view: { az: 46 },
})
