import { exercise, block, gait, link } from '../engine/kit'

export default exercise({
  name: 'Treadmill run',
  label: 'Course sur tapis',
  main: ['quadriceps', 'mollets'],
  help: ['fessiers', 'ischios'],
  ...gait({ step: 4, stance: 0.38, lift: 2.2, kick: 54, y: 10.35, base: 1.4, bounce: 0.28, tilt: 5, swing: 30, elbow: 88, seconds: 0.7, heel: 6, toe: 42, width: 0.6 }),
  props: [block(4.6, 0.35, 13, 0, 0, 1.02, 'dark'), ...[2.7, -2.7].map((x) => block(0.8, 1.45, 13.6, x, 0, 0)), ...[2.7, -2.7].map((x) => link([x, 1.2, 5.6], [x, 12.4, 7], 'steel', 0.22)), block(6.2, 1.8, 0.6, 0, 7, 11.6, 'dark', [-20, 0, 0]), ...[2.7, -2.7].map((x) => link([x, 10.8, 6.8], [x, 10.8, 3.8], 'steel', 0.17))],
  grip: 0.75,
  view: { az: 64 },
})
