import { exercise, chair, hold, sit } from '../engine/kit'
import type { Pose } from '../engine/types'

const pull = (p: number, y: number): Pose => ({ legL: { ankle: ['thighR', -0.1, -3, 1.2], knee: [1, 0.1, 0.5], point: p }, armR: { hand: ['footL', -0.1, y, 1.75], elbow: [1, -0.5, 0], palm: [0, 0.6, -1], fingers: [1, 0, 0] } })

export default exercise({
  name: 'Plantar fascia stretch with toes extended',
  label: 'Étirement de la voûte plantaire, orteils tirés',
  main: ['mollets'],
  help: [],
  start: { ...sit(), tilt: 10, bend: 14, neck: [18, 0, 0], legR: { foot: [1.3, 4.2], yaw: 4 }, armL: { hand: ['shinL', 0.2, -3.3, 0.7], elbow: [1, -0.2, 0] }, ...pull(14, -0.3) },
  ...hold({ ...pull(-14, -0.2), shape: { bigToe: 0.8 } }, { hold: 2.4 }),
  grip: 0.4,
  props: chair(),
  view: { az: 22, el: 14, on: ['shinL', 0, -2.8, 0], half: 4.2 },
})
