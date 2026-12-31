import { exercise, BAR_Y, hang, highBar, lift } from '../engine/kit'

export default exercise({
  name: 'Scapular pull-up',
  label: 'Traction scapulaire',
  main: ['hautdos', 'dorsaux'],
  help: [],
  start: { ...hang(3.4), y: 9.6, shrug: 10 },
  ...lift({ y: 10.36, tilt: -4, shrug: -16 }, { go: 1.1, hold: 0.9, back: 1.4 }),
  grip: 1,
  props: highBar(BAR_Y),
  view: { az: 160 },
})
