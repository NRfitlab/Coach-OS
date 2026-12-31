import { exercise, ACROSS, hold } from '../engine/kit'

export default exercise({
  name: 'Side-lying rib breathing',
  label: 'Respiration costale en décubitus latéral',
  main: ['dorsaux'],
  help: ['abdominaux'],
  start: { ...ACROSS, tilt: 0, side: -8, neck: [0, 0, 0], legs: { hip: 50, bend: 74, abd: 0, point: 10 }, armR: { hand: ['head', -0.9, 0.6, 0.6], elbow: [0, 0, 1], palm: 'up', fingers: [-1, 0, 0] }, armL: { up: 160, plane: 70, bend: 12 } },
  ...hold({ side: -24, armL: { up: 172 } }, { go: 2.4, hold: 0.5, back: 2.8 }),
  view: { az: 10, el: 26 },
})
