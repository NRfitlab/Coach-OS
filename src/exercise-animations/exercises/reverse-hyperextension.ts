import { block, exercise, handle, lift, PRONE } from '../engine/kit'

export default exercise({
  name: 'Reverse hyperextension',
  label: 'Extension de hanche inversée (reverse hyper)',
  main: ['fessiers', 'erecteurs'],
  help: ['ischios'],
  start: { ...PRONE, on: undefined, y: 10, z: 0, tilt: 88, neck: [2, 0, 0], legs: { hip: 82, bend: 24, abd: 1, point: 40 }, arms: { hand: [1.9, 6.6, 5.8], elbow: [1, -0.3, -0.2], thumb: 'fwd' } },
  ...lift({ legs: { hip: 0, bend: 2 } }, { go: 1.4, hold: 0.7, back: 2.1 }),
  grip: 1,
  props: [block(2.9, 0.8, 6.6, 0, 3.7, 7.85), block(0.5, 7.8, 0.5, 1.2, 6.2, 0, 'dark'), block(0.5, 7.8, 0.5, -1.2, 6.2, 0, 'dark'), block(0.5, 7.8, 0.5, 1.2, 1.6, 0, 'dark'), block(0.5, 7.8, 0.5, -1.2, 1.6, 0, 'dark'), block(4.6, 0.4, 0.4, 0, 5.8, 6.4, 'steel'), handle(1, 'handL'), handle(1, 'handR')],
  view: { az: 74 },
})
