import { exercise, ON_HIPS, lift, link } from '../engine/kit'

export default exercise({
  name: 'Banded terminal knee extension',
  label: 'Extension terminale du genou à la bande',
  main: ['quadriceps'],
  help: [],
  start: { y: 8.9, z: -0.6, tilt: 6, legL: { foot: [1, 0], yaw: 2, heel: 8 }, legR: { foot: [1, -2.6], yaw: 4, heel: 8 }, arms: ON_HIPS },
  ...lift({ y: 9.25, z: -0.5, tilt: 0, legL: { heel: 0 } }, { hold: 1.2 }),
  props: [link(['shinL', 0.6, -0.1, 0], [1.2, 5, 13]), link(['shinL', -0.6, -0.1, 0], [0.8, 5, 13]), link(['shinL', 0.6, -0.1, -0.35], ['shinL', -0.6, -0.1, -0.35])],
  view: { az: 62 },
})
