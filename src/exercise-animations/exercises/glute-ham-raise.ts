import { block, crossed, exercise, rep } from '../engine/kit'

export default exercise({
  name: 'Glute-ham raise',
  label: 'Glute-ham raise (GHD)',
  main: ['ischios', 'fessiers'],
  help: ['erecteurs', 'mollets'],
  start: { pin: ['shinL', 1.1, 6.6, 0], tilt: 2, neck: [0, 0, 0], legs: { hip: 0, abd: 0, rot: 0, bend: 88, point: 0 }, arms: crossed(2) },
  ...rep({ tilt: 82, neck: [-4, 0, 0], legs: { bend: 8 }, arms: crossed(82) }, { rest: 0.8, go: 2.8, hold: 0.4, back: 2 }),
  props: [{ shape: 'cylinder', size: [0.95, 3.8], at: [0, 5.15, 0.55], material: 'pad' }, block(0.6, 4.6, 0.6, 0, 0.55, 0, 'dark'), { shape: 'cylinder', size: [0.4, 3.8], at: [0, 7.4, -3.7], material: 'pad' }, { shape: 'cylinder', size: [0.4, 3.8], at: [0, 5.6, -3.7], material: 'pad' }, block(3.8, 3, 0.3, 0, -5.6, 5, 'dark'), block(0.5, 6.4, 0.5, 0, -6, 0, 'dark'), block(0.5, 0.4, 8, 0, -2.6, 0, 'dark')],
  view: { az: 78 },
})
