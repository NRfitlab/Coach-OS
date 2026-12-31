import { exercise, BAR_Y, hang, highBar } from '../engine/kit'

export default exercise({
  name: 'Toes to bar',
  label: 'Orteils à la barre',
  main: ['abdominaux', 'quadriceps'],
  help: ['dorsaux', 'avantbras'],
  // extension : poitrine devant la barre, talons derrière
  start: { ...hang(2.7), y: 9.71, z: 1.22, tilt: 6, bend: -16, neck: [-4, 0, 0], legs: { hip: -16, bend: 42, abd: 0, point: 30 } },
  flow: true,
  rest: 0,
  steps: [
    // gainage creux : les bras tendus poussent sur la barre, les épaules passent derrière elle
    { to: { y: 9.95, z: -1.1, tilt: -14, bend: 18, neck: [4, 0, 0], legs: { hip: 24, bend: 18, abd: 0, point: 35 } }, in: 0.5, effort: 0.5 },
    // les genoux montent vers la poitrine, puis les jambes fouettent : les deux pieds touchent la barre ensemble
    { to: { y: 10.45, z: -0.4, tilt: -38, bend: 30, neck: [8, 0, 0], legs: { hip: 112, bend: 105, abd: 0, point: 25 } }, in: 0.42, effort: 1 },
    { to: { y: 10.6, z: 1.6, tilt: -50, bend: 34, neck: [8, 0, 0], legs: { hip: 135, bend: 4, abd: 0, point: 45 } }, in: 0.3, hold: 0.08, effort: 1 },
    // descente accompagnée, puis les talons repassent derrière la barre
    { to: { y: 10.1, z: -0.5, tilt: -26, bend: 22, neck: [4, 0, 0], legs: { hip: 62, bend: 14, abd: 0, point: 35 } }, in: 0.42, effort: 0.6 },
    { in: 0.6, effort: 0.3 },
  ],
  grip: 1,
  props: highBar(BAR_Y),
  view: { az: 66 },
})
