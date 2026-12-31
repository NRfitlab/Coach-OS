import { exercise, ON_HIPS, STAND } from '../engine/kit'

const base = { foot: [0.4, 0], yaw: 4 } as const, toe = (x: number, z: number, heel: number) => ({ foot: [x, z] as const, heel, yaw: 4, knee: [0.3, 0, 1] as const })

export default exercise({
  name: 'Star excursion reach',
  label: 'Étoile d’équilibre (reach multidirectionnel)',
  main: ['fessiers'],
  help: ['mollets', 'quadriceps'],
  start: { ...STAND, legL: base, legR: { hip: 34, bend: 78, abd: 2, point: 4 }, arms: ON_HIPS },
  rest: 0.4,
  steps: [{ to: { y: 7.4, tilt: 12, legR: toe(-0.2, 5.2, 16) }, in: 1.1, hold: 0.25 }, { in: 0.9, hold: 0.15 }, { to: { y: 7.4, tilt: 26, roll: -4, legR: toe(5.6, 0.4, 20) }, in: 1.1, hold: 0.25 }, { in: 0.9, hold: 0.15 }, { to: { y: 7.2, tilt: 42, legR: toe(0.8, -5, 58) }, in: 1.1, hold: 0.25 }, { in: 0.9 }],
  view: { az: 34 },
})
