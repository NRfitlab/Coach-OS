import { block, exercise, lift, pad } from '../engine/kit'
import type { Shape } from '../engine/types'

export default exercise({
  name: 'Machine hip adduction',
  label: 'Adduction de hanche à la machine',
  main: ['adducteurs'],
  help: [],
  start: { y: 5.55, z: 0, tilt: -14, neck: [8, 0, 0], legs: { ankle: [3.8, 1.25, 3.5], point: 0, knee: [0.72, 1, 1] }, arms: { hand: ['pelvis', 2.5, -0.5, 1.3], elbow: [0.7, 0.2, -1], thumb: 'fwd' } },
  ...lift({ legs: { ankle: [1.35, 1.25, 4.2], point: 0, knee: [0.1, 1, 1] } }, { go: 1.4, hold: 0.9, back: 2.5 }),
  grip: 1,
  props: [pad(['chest', 0, 0, 0], [3.4, 6.4, 0.6], [0, -1.2, -1.15]), block(3.4, 0.7, 3.6, 0, 0.6, 3.9), block(0.8, 3.9, 1.6, 0, -0.4, 0, 'dark'), ...(['shinL', 'shinR'] as const).flatMap((s, i): Shape[] => [{ shape: 'box', size: [0.45, 2, 1.7], at: [s, i ? 0.85 : -0.85, -0.7, 0], material: 'pad' }, { shape: 'cylinder', size: [0.26, 1.6], at: [s.replace('shin', 'foot') as 'footL', 0, -0.98, 0.5], material: 'dark' }])],
  view: { az: 24, el: 16 },
})
