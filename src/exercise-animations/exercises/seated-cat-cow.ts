import { exercise, chair, sit, sway } from '../engine/kit'

export default exercise({
  name: 'Seated cat-cow',
  label: 'Chat-vache assis',
  main: ['hautdos', 'abdominaux'],
  help: ['erecteurs'],
  start: { ...sit(), arms: { hand: ['thighL', 0, -3.6, 1.35], elbow: [1, 0, -0.4] } },
  ...sway({ tilt: -14, bend: 46, neck: [30, 0, 0] }, { tilt: 12, bend: -30, neck: [-22, 0, 0] }, 1.7, 0.5),
  props: chair(),
  view: { az: 72 },
})
