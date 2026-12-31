import { exercise, BAR_Y, hang, highBar, hold } from '../engine/kit'

export default exercise({
  name: 'Passive hang',
  label: 'Suspension passive à la barre',
  main: ['dorsaux'],
  help: ['avantbras', 'hautdos'],
  start: { ...hang(2.4, [0.4, 0, -1]), shrug: 2 },
  ...hold({ y: 9.36, legs: { bend: 50 }, shrug: 16 }, { hold: 3 }),
  grip: 1,
  props: highBar(BAR_Y),
})
