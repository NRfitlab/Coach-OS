import { exercise, STAND, through } from '../engine/kit'

export default exercise({
  name: 'Sandbag lunge',
  label: 'Fente avec sac de sable',
  main: ['quadriceps', 'fessiers'],
  help: ['abdominaux'],
  start: { ...STAND, z: 0, arms: { hand: ['chest', 1.1, -0.7, 3], elbow: [1, -1, 0], thumb: 'up' } },
  ...through({ y: 7.9, z: 2, tilt: 4, legL: { foot: [1.2, 6.4], yaw: 4 }, legR: { foot: [1.1, -1.4], yaw: 0, heel: 44 } }, { y: 5.25, z: 2.6, tilt: 6, legL: { foot: [1.2, 6.4], yaw: 4 }, legR: { foot: [1.1, -1.4], yaw: 0, heel: 60 } }),
  load: 0.35,
  props: [{ shape: 'cylinder', size: [0.95, 5.4], at: ['chest', 0, 0, 0], offset: [0, 0.2, 2.75], material: 'wood' }],
  view: { az: 58 },
})
