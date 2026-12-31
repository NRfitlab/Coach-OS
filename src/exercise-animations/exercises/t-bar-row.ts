import { exercise, BENT, handle, lift, link } from '../engine/kit'

export default exercise({
  name: 'T-bar row',
  label: 'Rowing T-bar',
  main: ['hautdos', 'dorsaux'],
  help: ['biceps', 'erecteurs'],
  start: { ...BENT, legs: { foot: [2, 0], yaw: 10 }, arms: { hang: [0.6, 1.7], thumb: 'fwd' } },
  ...lift({ arms: { hand: ['waist', 0.6, 0.9, 1.75], elbow: [0.6, 1, -0.2], thumb: 'fwd' } }),
  grip: 1, load: 0.3,
  props: [{ ...link('hands', [0, 0.4, -21], 'steel', 0.18), length: 22.92, background: true }, { shape: 'cylinder', size: [1.6, 0.5], at: 'hands', offset: [0, -0.4, 1.9], rotate: [0, 90, 0], level: true, material: 'dark' }, handle(1, 'handL'), handle(1, 'handR')],
  view: { az: 58 },
})
