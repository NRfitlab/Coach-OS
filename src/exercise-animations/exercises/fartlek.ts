import { exercise, gait } from '../engine/kit'

const slow = gait({ step: 3.6, stance: 0.38, lift: 1.8, kick: 48, y: 8.95, bounce: 0.28, tilt: 5, swing: 26, elbow: 88, seconds: 0.74, heel: 6, toe: 40, width: 0.6 })
const fast = gait({ step: 4.8, stance: 0.38, lift: 3.4, kick: 74, y: 8.95, bounce: 0.34, tilt: 10, swing: 44, elbow: 92, seconds: 0.6, heel: 4, toe: 48, width: 0.6 })
// quatre foulées lentes puis quatre rapides, dans la même boucle
const lap = [...Array<typeof slow>(4).fill(slow), ...Array<typeof fast>(4).fill(fast)]

export default exercise({
  name: 'Fartlek',
  label: 'Fartlek',
  main: ['quadriceps', 'mollets'],
  help: ['fessiers', 'ischios'],
  start: slow.start,
  flow: true, rest: 0,
  steps: lap.flatMap((g, k) => g.steps.map((s, i) => ({ to: i < g.steps.length - 1 ? s.to : (lap[k + 1] ?? slow).start, in: s.in, effort: g === fast ? 1 : 0.55 }))),
  travel: 4 * (slow.travel ?? 0) + 4 * (fast.travel ?? 0),
  grip: 0.75,
  view: { az: 58 },
})
