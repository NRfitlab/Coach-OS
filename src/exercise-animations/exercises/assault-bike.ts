import { exercise, bikeFrame, handle, link, pedal } from '../engine/kit'

export default exercise({
  name: 'Assault bike',
  label: 'Assault bike',
  main: ['quadriceps', 'fessiers', 'deltoides', 'abdominaux'],
  help: [],
  ...pedal({ seconds: 0.85, tilt: 26, arms: (c) => ({ armL: { hand: [2.5, 12.6, 4.4 - 1.5 * c], elbow: [0.7, -1, -0.4], thumb: 'up' }, armR: { hand: [2.5, 12.6, 4.4 + 1.5 * c], elbow: [0.7, -1, -0.4], thumb: 'up' }, twist: 7 * c }) }),
  grip: 1,
  props: [...bikeFrame(), { shape: 'cylinder', size: [2.7, 0.7], at: [0, 3.4, 5.6], material: 'dark' }, { shape: 'cylinder', size: [2.3, 0.76], at: [0, 3.4, 5.6], material: 'pad' }, ...[0, 60, 120].map((a) => ({ shape: 'box' as const, size: [0.8, 4.4, 0.3], at: [0, 3.4, 5.6] as const, turns: 3, rotate: [a, 0, 0] as const, material: 'dark' as const })), link([1.9, 3.4, 4.2], 'handL', 'steel', 0.18), link([-1.9, 3.4, 4.2], 'handR', 'steel', 0.18), handle(1.2, 'handL'), handle(1.2, 'handR')],
  view: { az: 64 },
})
