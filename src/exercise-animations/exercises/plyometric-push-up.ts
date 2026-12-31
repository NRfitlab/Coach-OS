import { exercise, PLANK } from '../engine/kit'
import type { Arm } from '../engine/types'

const arms = (y: number, z = 4.9): Arm => ({ hand: [2.5, y, z], elbow: [0.75, 0, -1], palm: 'down', fingers: 'fwd' })

export default exercise({
  name: 'Plyometric push-up',
  label: 'Pompe pliométrique',
  main: ['pectoraux', 'triceps'],
  help: ['deltoides', 'abdominaux'],
  start: { ...PLANK, arms: arms(0.02) },
  rest: 0.5,
  steps: [
    { to: { y: 2.2, z: 0.95, tilt: 84.5, neck: [-4, 0, 0] }, in: 1.1, hold: 0.05, effort: 0.6 },
    { to: { y: 4.45, z: -0.2, tilt: 71 }, in: 0.3, ease: 'push' },
    // les mains quittent le sol, coudes presque tendus
    { to: { y: 5, z: 0.25, tilt: 67, arms: arms(1.5) }, in: 0.2, ease: 'land', effort: 0.6 },
    { to: { y: 4.3, z: -0.1, tilt: 73, arms: arms(0.02) }, in: 0.2, ease: 'push', effort: 0.4 },
    { to: { y: 3.1, z: 0.45, tilt: 79 }, in: 0.25, ease: 'land', effort: 0.9 },
    { in: 0.6 },
  ],
  grip: -1,
  view: { az: 64, el: 8 },
})
