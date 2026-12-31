import { AT_SIDES, dumbbells, exercise, STAND, through } from '../engine/kit'

export default exercise({
  name: 'Forward lunge',
  label: 'Fente avant',
  main: ['quadriceps', 'fessiers'],
  help: ['ischios', 'adducteurs'],
  start: { ...STAND, z: 0, arms: AT_SIDES },
  // le pied part devant et se pose, puis le corps descend ; retour en poussant dans le pied avant
  ...through({ y: 8, z: 4, tilt: 5, legL: { foot: [1.1, 8.2], yaw: 3 }, legR: { foot: [1.1, 0], yaw: 2, heel: 34 } }, { y: 5.3, z: 5.4, tilt: 6, legL: { foot: [1.1, 8.2], yaw: 3 }, legR: { foot: [1.1, 0], yaw: 2, heel: 58 } }, { go: 1.8, hold: 0.4, back: 1.5 }),
  grip: 1, load: 0.3,
  props: dumbbells(),
  view: { az: 62 },
})
