/* eslint-env node */
// Run with: node tests/run-tests.js
const S = require('../js/sim-core.js');
let failed = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failed++;
  console.log((ok ? 'PASS ' : 'FAIL ') + label + '  expected ' + JSON.stringify(expected) + '  got ' + JSON.stringify(actual));
}
function both(name, exp) {
  const p = S.assemble(S.PROGRAMS[name]);
  const v = S.simulate(p, 'vn'), h = S.simulate(p, 'harvard');
  check(name + ': instructions (vn, harvard)', [v.instructions, h.instructions], exp.n);
  check(name + ': cycles (vn, harvard)', [v.cycles, h.cycles], exp.cycles);
  check(name + ': bus conflicts', v.conflicts, exp.conflicts);
  exp.mem.forEach(([a, vv, hv]) => check(name + ': data[' + a + '] (vn, harvard)', [v.dmem[a], h.dmem[a]], [vv, hv]));
  return { v, h };
}
both('Add two numbers', { n: [4, 4], cycles: [12, 9], conflicts: 3, mem: [[22, 12, 12]] });
both('Countdown loop', { n: [9, 9], cycles: [23, 22], conflicts: 1, mem: [[20, 0, 0]] });
both('Immediate mix', { n: [6, 6], cycles: [15, 13], conflicts: 2, mem: [[20, 15, 15], [21, 12, 12]] });
const r = both('Self-modifying array sum', { n: [31, 31], cycles: [93, 66], conflicts: 27, mem: [[23, 21, 15]] });
check('Self-modify: instruction at address 1 (vn, harvard)', [r.v.imem[1], r.h.imem[1]], [323, 320]);
[[4, 8, 20, 2.5], [10, 14, 50, 3.571], [100, 104, 500, 4.808]].forEach(([n, c, np, sp]) => {
  const p = S.pipeline(n);
  check('Pipeline N=' + n, [p.cycles, p.nonPipelined, Number(p.speedup.toFixed(3))], [c, np, sp]);
});
console.log(failed ? failed + ' test(s) FAILED' : 'All tests passed');
process.exit(failed ? 1 : 0);
