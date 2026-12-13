/* eslint-env node */
/* Simulator engine. No DOM code here, so it runs in the browser and in Node. */
(function (root) {
  const SIZE = 32;
  // An instruction is one number: opcode * 100 + operand. Example: ADD 20 = 320
  const NAMES = ['HLT','LOAD','STORE','ADD','SUB','JMP','JNZ','LOADI','ADDI','SUBI'];
  const USES_DATA = ['LOAD','STORE','ADD','SUB'];
  const JUMPS = ['JMP','JNZ'];

  function assemble(text) {
    const code = [], data = {};
    text.split('\n').forEach((raw, i) => {
      const line = raw.split(';')[0].trim();
      if (!line) return;
      const fail = m => { throw new Error('Line ' + (i + 1) + ': ' + m); };
      const p = line.split(/\s+/);
      if (p[0][0] === '@') {                       // data line: @address value
        const a = Number(p[0].slice(1)), v = Number(p[1]);
        if (!Number.isInteger(a) || a < 0 || a >= SIZE) fail('address must be 0-31');
        if (p.length !== 2 || !Number.isInteger(v)) fail('use @address value');
        data[a] = v;
      } else {
        const op = NAMES.indexOf(p[0].toUpperCase());
        if (op < 0) fail('unknown instruction ' + p[0]);
        const n = op === 0 ? 0 : Number(p[1]);
        if (p.length !== (op === 0 ? 1 : 2)) fail('wrong number of operands');
        if (!Number.isInteger(n) || n < 0 || n > 99) fail('operand must be 0-99');
        code.push(op * 100 + n);
      }
    });
    if (!code.length) throw new Error('The program has no instructions');
    if (code.length > SIZE) throw new Error('Program is too long');
    Object.keys(data).forEach(a => {
      if (Number(a) < code.length) throw new Error('Data at @' + a + ' overlaps the program');
    });
    return { code, data };
  }

  function decode(word) {
    const op = Math.floor(word / 100), arg = word % 100;
    if (word < 0 || op >= NAMES.length) throw new Error(word + ' is not a valid instruction');
    return { name: NAMES[op], arg, text: op === 0 ? 'HLT' : NAMES[op] + ' ' + arg };
  }

  /* arch: 'vn' (one memory, one bus) or 'harvard' (two memories, two buses).
     The next fetch tries to share a cycle with the current execute. */
  function simulate(program, arch, limit = 500) {
    const imem = Array(SIZE).fill(0);
    const dmem = arch === 'vn' ? imem : Array(SIZE).fill(0);
    program.code.forEach((w, a) => imem[a] = w);
    Object.entries(program.data).forEach(([a, v]) => dmem[a] = v);

    const s = { pc: 0, ir: 0, imar: 0, imdr: 0, mar: 0, mdr: 0, acc: 0 };
    const rows = [], executed = [];
    let conflicts = 0, overlapRow = null;

    const check = a => { if (a >= SIZE) throw new Error('Address ' + a + ' is outside memory'); };
    const newRow = () => {
      const r = { cycle: rows.length + 1, actions: [], conflict: false };
      rows.push(r); return r;
    };
    const save = r => Object.assign(r, s, { imem: imem.slice(), dmem: dmem.slice() });

    for (let n = 0; ; n++) {
      if (n >= limit) throw new Error('Stopped: more than ' + limit + ' instructions (endless loop?)');

      // FETCH
      const f = overlapRow || newRow();
      check(s.pc);
      s.imar = s.pc; s.imdr = imem[s.pc]; s.ir = s.imdr;
      if (arch === 'vn') { s.mar = s.imar; s.mdr = s.imdr; }
      f.actions.push('FETCH: IR <- M[' + s.pc + '] = ' + s.ir);
      s.pc++; save(f);

      // DECODE
      const ins = decode(s.ir);
      executed.push(ins.text);
      const d = newRow();
      d.actions.push('DECODE: ' + ins.text); save(d);

      // EXECUTE
      const e = newRow();
      const a = ins.arg;
      if (USES_DATA.includes(ins.name)) {
        check(a); s.mar = a;
        if (ins.name === 'STORE') { s.mdr = s.acc; dmem[a] = s.mdr; }
        else {
          s.mdr = dmem[a];
          if (ins.name === 'LOAD') s.acc = s.mdr;
          if (ins.name === 'ADD') s.acc += s.mdr;
          if (ins.name === 'SUB') s.acc -= s.mdr;
        }
      }
      if (ins.name === 'LOADI') s.acc = a;
      if (ins.name === 'ADDI') s.acc += a;
      if (ins.name === 'SUBI') s.acc -= a;
      if (ins.name === 'JMP' || (ins.name === 'JNZ' && s.acc !== 0)) s.pc = a;
      e.actions.push('EXECUTE: ' + ins.text); save(e);

      if (ins.name === 'HLT') break;

      overlapRow = null;
      if (JUMPS.includes(ins.name)) continue;          // PC is not known early
      if (arch === 'vn' && USES_DATA.includes(ins.name)) {
        e.conflict = true; conflicts++;                // bus busy, fetch waits
        e.actions.push('BUS CONFLICT: next fetch waits');
        continue;
      }
      overlapRow = e;                                  // fetch in this same cycle
    }

    return {
      arch, rows, executed, conflicts,
      instructions: executed.length,
      cycles: rows.length,
      sequentialCycles: 3 * executed.length,
      imem, dmem, acc: s.acc
    };
  }

  function pipeline(n) {
    if (!Number.isInteger(n) || n < 1) throw new Error('N must be a positive whole number');
    const k = 5;
    return { n, stages: ['IF','ID','EX','MEM','WB'], cycles: k + n - 1,
             nonPipelined: k * n, speedup: (k * n) / (k + n - 1) };
  }

  // Stage that instruction i (0-based) occupies in cycle c (1-based), or ''
  function stageAt(i, c) { return ['IF','ID','EX','MEM','WB'][c - 1 - i] || ''; }

  const PROGRAMS = {
    'Add two numbers': 'LOAD 20\nADD 21\nSTORE 22\nHLT\n@20 5\n@21 7',
    'Countdown loop': 'LOADI 3\nSUBI 1\nJNZ 1\nSTORE 20\nHLT',
    'Immediate mix': 'LOADI 10\nADDI 5\nSTORE 20\nSUBI 3\nSTORE 21\nHLT',
    'Self-modifying array sum': [
      'LOAD 23    ; sum',
      'ADD 20     ; this instruction gets rewritten',
      'STORE 23',
      'LOAD 1     ; read address 1 as a number',
      'ADD 25     ; +1 moves to the next array element',
      'STORE 1    ; write the new instruction back',
      'LOAD 24    ; counter',
      'SUB 25',
      'STORE 24',
      'JNZ 0',
      'HLT',
      '@20 5', '@21 7', '@22 9', '@23 0', '@24 3', '@25 1'
    ].join('\n')
  };

  const api = { SIZE, assemble, decode, simulate, pipeline, stageAt, PROGRAMS };
  if (typeof module !== 'undefined') module.exports = api; else root.Sim = api;
})(this);
