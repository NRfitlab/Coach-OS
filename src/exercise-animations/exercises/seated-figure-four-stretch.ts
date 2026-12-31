import { exercise, chair, hold, sit } from '../engine/kit'

export default exercise({
  name: 'Seated figure-four stretch',
  label: 'Figure 4 assis',
  main: ['fessiers'],
  help: [],
  start: { ...sit(), legR: { foot: [1.3, 4.2], yaw: 4 }, legL: { ankle: ['thighR', 0.4, -3.4, 1.15], knee: [1, 0.1, 0.5], point: 0 }, armL: { hand: ['thighL', 0, -3.5, 0.95], elbow: [1, 0, -0.4] }, armR: { hand: ['shinL', 0, -3.4, 1], elbow: [0.6, 0, -1] } },
  ...hold({ tilt: 34, bend: 4, neck: [-6, 0, 0] }),
  props: chair(),
  view: { az: 40 },
})
