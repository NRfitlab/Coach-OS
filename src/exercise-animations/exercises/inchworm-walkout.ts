import { exercise, STAND, floor } from '../engine/kit'
import type { Pose } from '../engine/types'

const plant = (l: number, r: number): Pose => ({ armL: floor(2, l), armR: floor(2, r) })

export default exercise({
  name: 'Inchworm walkout',
  label: 'Marche de la chenille',
  main: ['ischios', 'deltoides'],
  help: ['mollets', 'abdominaux'],
  start: STAND,
  rest: 0.3,
  steps: [
    { to: { y: 8.4, z: -1.2, tilt: 122, bend: 26, legs: { foot: [1.3, 0], yaw: 4, heel: 6 }, ...plant(3, 3) }, in: 1.2 },
    { to: { y: 8.1, z: -0.3, tilt: 126, bend: 10, legs: { foot: [1.3, 0], yaw: 4, heel: 18 }, ...plant(5.6, 3) }, in: 0.5 },
    { to: { y: 7.6, z: 1, tilt: 118, legs: { foot: [1.3, 0], yaw: 4, heel: 30 }, ...plant(5.6, 8.4) }, in: 0.5 },
    { to: { y: 6.6, z: 4, tilt: 104, legs: { foot: [1.3, 0], yaw: 4, heel: 44 }, ...plant(11, 8.4) }, in: 0.5 },
    { to: { y: 4.6, z: 9.2, tilt: 76, neck: [-6, 0, 0], legs: { foot: [1.1, 0], yaw: 2, heel: 66 }, ...plant(13.6, 13.6) }, in: 0.6, hold: 0.5 },
    { to: { y: 6.6, z: 5.6, tilt: 104, legL: { foot: [1.1, 0.6], yaw: 2, heel: 44 }, legR: { foot: [1.1, -1.6], yaw: 2, heel: 52 }, ...plant(9.6, 9.6) }, in: 0.7, travel: 4 },
    { to: { y: 7.9, z: 2.4, tilt: 122, bend: 12, legL: { foot: [1.1, -0.6], yaw: 2, heel: 24 }, legR: { foot: [1.1, 1.4], yaw: 2, heel: 20 }, ...plant(5.6, 5.6) }, in: 0.7, travel: 4 },
    { to: { y: 8.4, z: -0.8, tilt: 122, bend: 26, legs: { foot: [1.3, 0], yaw: 4, heel: 6 }, ...plant(2.4, 2.4) }, in: 0.6, travel: 3.2 },
    { in: 1.2, effort: 0.2 },
  ],
  grip: -0.7,
  view: { az: 74 },
})
