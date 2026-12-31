import { block, exercise, lift, pad } from '../engine/kit'
import type { Shape } from '../engine/types'

export default exercise({
  name: 'Machine hip abduction',
  label: 'Abduction de hanche à la machine',
  main: ['fessiers'],
  help: [],
  start: { y: 5.55, z: 0, tilt: -8, neck: [4, 0, 0], legs: { ankle: [1.1, 1.25, 4.2], point: 0, knee: [0.05, 1, 1] }, arms: { hand: ['pelvis', 2.5, -0.5, 1.3], elbow: [0.7, 0.2, -1], thumb: 'fwd' } },
  ...lift({ legs: { ankle: [3.9, 1.25, 3.4], point: 0, knee: [0.75, 1, 1] } }, { go: 1.3, hold: 0.7, back: 2.3 }),
  grip: 1,
  props: [pad(['chest', 0, 0, 0], [3.4, 6.4, 0.6], [0, -1.2, -1.15]), block(3.4, 0.7, 3.6, 0, 0.6, 3.9), block(0.8, 3.9, 1.6, 0, -0.4, 0, 'dark'), ...(['shinL', 'shinR'] as const).flatMap((s, i): Shape[] => [{ shape: 'box', size: [0.45, 2, 1.7], at: [s, i ? -0.78 : 0.78, -0.55, 0.1], material: 'pad' }, { shape: 'cylinder', size: [0.26, 1.6], at: [s.replace('shin', 'foot') as 'footL', 0, -0.98, 0.5], material: 'dark' }])],
  view: { az: 32, el: 16 },
})
