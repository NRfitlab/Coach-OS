import { exercise, BEHIND_HEAD, hold, roller } from '../engine/kit'

export default exercise({
  name: 'Thoracic extension over foam roller',
  label: 'Extension thoracique sur rouleau',
  main: ['hautdos'],
  help: ['pectoraux'],
  start: { y: 1.15, z: 0, tilt: -68, bend: 22, neck: [16, 0, 0], legs: { foot: [1.3, 4.2], yaw: 4 }, arms: BEHIND_HEAD },
  ...hold({ y: 1.15, tilt: -66, bend: -30, neck: [-4, 0, 0] }, { hold: 1.4 }),
  props: roller(-3.4, 0.75),
  view: { az: 76 },
})
