import { exercise, chair, sit, sway } from '../engine/kit'

export default exercise({
  name: 'Seated tibial rotation',
  label: 'Rotation tibiale assise',
  main: ['ischios'],
  help: [],
  start: { ...sit(), legL: { foot: [1.3, 4.1], yaw: 4, knee: [0, 0.3, 1] } },
  ...sway({ legL: { yaw: -22 } }, { legL: { yaw: 34 } }, 1.4, 0.5),
  props: chair(),
  view: { az: 30, el: 16, on: [0.8, 2.6, 3.4], half: 4.2 },
})
