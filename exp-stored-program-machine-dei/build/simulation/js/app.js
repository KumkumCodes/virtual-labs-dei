/* eslint-env browser */
/* global Sim, PAGES, QUIZ */
const $ = id => document.getElementById(id);
const ORDER = ['Aim','Theory','Pretest','Procedure','Simulation','Posttest','References','Contributors','Feedback'];
let mode = 'vn', results = [], cycle = 0, timer = null, pCycle = 1, program = null, loadedSource = '';

/* localStorage can be unavailable on file:// URLs; fail quietly. */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
};

/* ---------- page navigation ---------- */
$('nav').innerHTML = ORDER.map(n => `<a href="#${n}">${n}</a>`).join('');
function showPage() {
  const name = ORDER.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'Simulation';
  stop();
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('active', a.textContent === name));
  $('simulation').hidden = name !== 'Simulation';
  $('page').hidden = name === 'Simulation';
  if (QUIZ[name]) showQuiz(name);
  else if (PAGES[name]) $('page').innerHTML = PAGES[name];
}
function showQuiz(name) {
  $('page').innerHTML = `<h2>${name}</h2>` + QUIZ[name].map((q, i) =>
    `<div class="card"><p>${i + 1}. ${q[0]}</p>` + q[1].map((o, j) =>
      `<label><input type="radio" name="q${i}" value="${j}"> ${o}</label><br>`).join('') +
    `<b id="a${i}"></b></div>`).join('') + '<button id="check">Check answers</button> <b id="score"></b>';
  $('check').onclick = () => {
    let score = 0;
    QUIZ[name].forEach((q, i) => {
      const pick = document.querySelector(`input[name=q${i}]:checked`);
      const ok = pick && Number(pick.value) === q[2];
      if (ok) score++;
      $('a' + i).textContent = ok ? 'Correct' : 'Not correct';
    });
    $('score').textContent = `Score: ${score} / ${QUIZ[name].length}`;
  };
}

/* ---------- guided text ---------- */
const MODE_INFO = {
  vn: {
    title: 'Von Neumann &mdash; one memory, one shared bus',
    what: 'Instructions and data live in the same 32-box memory. A single bus carries one value per cycle, so when an instruction such as LOAD, STORE, ADD or SUB uses memory during EXECUTE, the next FETCH has to wait. That wait is the red <b>bus conflict</b> in the trace.',
    map: 'vn',
    tryIt: 'With <b>Add two numbers</b> loaded, press <b>Step</b> three times. The first three cycles are FETCH, DECODE and EXECUTE. The EXECUTE row turns red because the shared bus is busy, so the next fetch waits.',
    watch: 'ACC after each EXECUTE. Yellow boxes show exactly what changed. Each red row is one missed chance to overlap fetch with execute.'
  },
  harvard: {
    title: 'Harvard &mdash; two memories, two buses',
    what: 'Instructions and data have their own memories and their own buses. FETCH can read the next instruction in the same cycle that EXECUTE reads or writes data. The same program usually needs fewer cycles than on Von Neumann.',
    map: 'harvard',
    tryIt: 'With <b>Add two numbers</b> still loaded, switch to this tab and press <b>Step</b>. Compare the total with Von Neumann: both machines reach the same answer, but not in the same number of cycles.',
    watch: 'The two memory panels: <b>instruction memory</b> and <b>data memory</b>. In strict Harvard, STORE writes only to data memory, so a program cannot rewrite its own instructions.'
  },
  pipeline: {
    title: 'Pipeline &mdash; an ideal five-stage assembly line',
    what: 'Instead of finishing one instruction before starting the next, the processor moves each instruction through IF &rarr; ID &rarr; EX &rarr; MEM &rarr; WB and starts a new one every cycle. The first instruction needs 5 cycles; after that one finishes per cycle.',
    map: 'pipeline',
    tryIt: 'Set <b>N = 4</b> and press <b>Step one cycle</b> several times. Watch the diagonal pattern: each instruction is one stage behind the one before it.',
    watch: 'The speedup formula. For N instructions, pipelined time is N + 4 against 5N without a pipeline, so speedup is 5N / (N + 4). It approaches 5 but never reaches it.'
  },
  compare: {
    title: 'Compare &mdash; the trade-offs in one place',
    what: 'This view puts the two designs side by side and shows what the currently loaded program costs on each. Use it after you have stepped through the program at least once.',
    map: 'none',
    tryIt: 'Load each example in the Von Neumann tab, look at the live totals here, then explain why the self-modifying program gives different answers.',
    watch: 'Cost versus speed: Harvard can fetch and read data together, but it needs two memories and two buses. Most real processors use a modified Harvard design with split caches and shared main memory.'
  }
};

const PROGRAM_INFO = {
  'Add two numbers': 'Adds the 5 stored in box 20 to the 7 in box 21, stores the result (12) in box 22 and stops. There are no jumps, so the only difference between the machines is the shared bus.',
  'Countdown loop': 'Starts with 3 in ACC and subtracts 1 until ACC reaches 0. JNZ 1 jumps back to box 1 while ACC is not zero, so the same SUBI instruction runs four times before 0 is stored in box 20.',
  'Immediate mix': 'Uses numbers written inside the instructions (LOADI, ADDI, SUBI) instead of reading memory. ACC becomes 15 and is stored in box 20; subtracting 3 leaves 12, which is stored in box 21.',
  'Self-modifying array sum': 'Adds the numbers in boxes 20, 21 and 22 by rewriting the ADD instruction in box 1 on each pass. On Von Neumann the rewrite succeeds, so the sum is 21. On Harvard, STORE cannot change instruction memory, so ADD 20 repeats and the sum is 15.'
};

function modeMap(kind) {
  if (kind === 'vn') {
    return `<div class="map">
      <div class="node cpu"><b>CPU</b><span>PC &middot; IR &middot; ACC</span></div>
      <div class="wire"><span>one shared bus</span><i>&#8645;</i></div>
      <div class="node mem"><b>Memory</b><span>instructions + data</span></div>
    </div>`;
  }
  if (kind === 'harvard') {
    return `<div class="map">
      <div class="node cpu"><b>CPU</b><span>PC &middot; IR &middot; ACC</span></div>
      <div class="wires">
        <div class="wire"><span>instruction bus</span><i>&#8645;</i><div class="node mem"><b>Instruction memory</b></div></div>
        <div class="wire"><span>data bus</span><i>&#8645;</i><div class="node mem"><b>Data memory</b></div></div>
      </div>
    </div>`;
  }
  if (kind === 'pipeline') {
    return `<div class="map">
      <div class="stage-flow">
        <span class="IF">IF</span><i>&rarr;</i><span class="ID">ID</span><i>&rarr;</i>
        <span class="EX">EX</span><i>&rarr;</i><span class="MEM">MEM</span><i>&rarr;</i><span class="WB">WB</span>
      </div>
      <p class="hint">Five stations, one instruction in each, like an assembly line.</p>
    </div>`;
  }
  return '';
}

function contextHTML(info) {
  return `<div class="context-head"><h3>${info.title}</h3><span class="pill">tab guide</span></div>
    <p>${info.what}</p>
    ${modeMap(info.map)}
    <div class="context-cols">
      <div><b>Try this</b><p>${info.tryIt}</p></div>
      <div><b>Watch for</b><p>${info.watch}</p></div>
    </div>`;
}

function renderContext() {
  $('context').innerHTML = contextHTML(MODE_INFO[mode]);
}

function renderProgramNote() {
  const name = $('example').value;
  const note = PROGRAM_INFO[name];
  $('programNote').innerHTML = note
    ? `<b>${name}</b><p>${note}</p>`
    : '<b>Your program</b><p>Type instructions and optional data lines, then press Load program.</p>';
}

function watchAddresses() {
  const set = new Set(Object.keys(program.data).map(Number));
  const names = ['LOAD', 'STORE', 'ADD', 'SUB'];
  program.code.forEach(w => {
    try {
      const d = Sim.decode(w);
      if (names.includes(d.name) && d.arg >= program.code.length) set.add(d.arg);
    } catch (e) { /* ignore */ }
  });
  return Array.from(set).sort((a, b) => a - b);
}

function renderExpected() {
  const box = $('expected');
  if (!program) { box.innerHTML = ''; return; }
  try {
    const vn = Sim.simulate(program, 'vn');
    const hv = Sim.simulate(program, 'harvard');
    const addrs = watchAddresses();
    const describe = r => {
      const parts = [`ACC = <b>${r.acc}</b>`];
      if (addrs.length) parts.push(addrs.map(a => `box ${a} = ${r.dmem[a]}`).join(', '));
      const changed = r.imem
        .map((w, a) => (a < program.code.length && w !== program.code[a] ? a : -1))
        .filter(a => a >= 0);
      changed.forEach(a => {
        try { parts.push(`box ${a} now holds ${Sim.decode(r.imem[a]).text}`); } catch (e) { /* ignore */ }
      });
      return `${parts.join(' &middot; ')} <span class="muted">(${r.cycles} cycles, ${r.conflicts} bus conflict${r.conflicts === 1 ? '' : 's'})</span>`;
    };
    box.innerHTML = `<summary>Check the expected result (spoiler)</summary>
      <div class="expected-body">
        <p><b>Von Neumann:</b> ${describe(vn)}</p>
        <p><b>Harvard:</b> ${describe(hv)}</p>
        <p class="hint">Both machines give the same answer unless a program rewrites its own instructions.
          Cycle counts are for the program exactly as loaded.</p>
      </div>`;
  } catch (e) {
    box.innerHTML = `<summary>Expected result</summary><div class="expected-body"><p class="error">${e.message}</p></div>`;
  }
}

/* ---------- von Neumann and Harvard ---------- */
function load() {
  stop();
  loadedSource = $('source').value;
  $('dirty').textContent = '';
  try {
    program = Sim.assemble($('source').value);
    results = (mode === 'harvard' ? ['vn', 'harvard'] : ['vn']).map(a => Sim.simulate(program, a));
    $('error').textContent = '';
  } catch (e) { program = null; results = []; $('error').textContent = e.message; }
  cycle = 0; pCycle = 1;
  renderProgramNote();
  renderExpected();
  draw(); drawPipeline();
  if (mode === 'compare') renderCompare();
}
const lastCycle = () => Math.max(0, ...results.map(r => r.cycles));
function stop() { clearInterval(timer); timer = null; }
function move(d) { cycle = Math.min(lastCycle(), Math.max(0, cycle + d)); draw(); }

/* Turn one trace row into a plain-English explanation. */
function explainCycle(r, c) {
  if (!c) {
    return { text: 'Ready. Press <b>Step</b> or the <kbd>&rarr;</kbd> key to begin.', conflict: false, chips: [] };
  }
  const row = r.rows[c - 1];
  const prev = c > 1 ? r.rows[c - 2] : null;
  const hasFetch = row.actions.some(a => a.startsWith('FETCH'));
  const hasDecode = row.actions.some(a => a.startsWith('DECODE'));
  const hasExecute = row.actions.some(a => a.startsWith('EXECUTE'));
  const conflict = row.actions.some(a => a.startsWith('BUS CONFLICT'));
  const vn = r.arch === 'vn';
  const fetchAction = row.actions.find(a => a.startsWith('FETCH')) || '';
  const fetchMatch = fetchAction.match(/M\[(\d+)\]/);
  const fetchAddr = fetchMatch ? fetchMatch[1] : (row.pc - 1);
  const execAction = row.actions.find(a => a.startsWith('EXECUTE: '));
  const execText = execAction ? execAction.slice('EXECUTE: '.length).trim() : '';
  const parts = [];

  if (hasFetch && hasExecute) {
    parts.push(`<b>Fetch + execute share this cycle.</b> The CPU reads box <b>${fetchAddr}</b> into IR while it also does this: ` +
      executeText(execText, row, prev, vn) + ' ' +
      (vn ? 'Even with one bus this works, because this EXECUTE did not use memory.'
          : 'The two buses do two jobs at once.'));
  } else if (hasFetch) {
    parts.push(`<b>Fetch.</b> Read the instruction in box <b>${fetchAddr}</b> into IR. PC moves to <b>${row.pc}</b>.`);
  } else if (hasDecode) {
    let decoded = '';
    try { decoded = Sim.decode(row.ir).text; } catch (e) { /* ignore */ }
    parts.push(`<b>Decode.</b> The control unit works out the instruction: <b>${decoded || '?'}</b>.`);
  } else if (hasExecute) {
    parts.push('<b>Execute.</b> ' + executeText(execText, row, prev, vn));
  }

  if (conflict) {
    parts.push('The shared bus is busy, so the next fetch waits one cycle &mdash; a <b>bus conflict</b>.');
  }

  return { text: parts.join(' '), conflict, chips: changeChips(r, c) };
}

function executeText(text, row, prev, vn) {
  const bits = text.split(/\s+/);
  const name = (bits[0] || '').toUpperCase();
  const arg = Number(bits[1] || 0);
  const before = prev ? prev.acc : 0;
  switch (name) {
    case 'LOAD':
      return `Copy the value in box <b>${arg}</b> (${row.mdr}) into ACC (${before} &rarr; ${row.acc}).`;
    case 'STORE':
      return `Copy ACC (${row.mdr}) into box <b>${arg}</b>. ` +
        (vn ? 'In Von Neumann this changes shared memory.' : 'In Harvard this writes data memory only.');
    case 'ADD':
      return `Add box <b>${arg}</b> (${row.mdr}) to ACC: ${before} + ${row.mdr} = <b>${row.acc}</b>.`;
    case 'SUB':
      return `Subtract box <b>${arg}</b> (${row.mdr}) from ACC: ${before} &minus; ${row.mdr} = <b>${row.acc}</b>.`;
    case 'LOADI':
      return `Put the number <b>${arg}</b> itself into ACC (${before} &rarr; ${row.acc}). No memory read.`;
    case 'ADDI':
      return `Add the number <b>${arg}</b> itself to ACC: ${before} + ${arg} = <b>${row.acc}</b>. No memory read.`;
    case 'SUBI':
      return `Subtract the number <b>${arg}</b> from ACC: ${before} &minus; ${arg} = <b>${row.acc}</b>. No memory read.`;
    case 'JMP':
      return `Jump to the instruction in box <b>${arg}</b>. PC becomes <b>${row.pc}</b>.`;
    case 'JNZ': {
      const jumped = row.pc === arg;
      return `Check ACC = <b>${row.acc}</b>. Because it is ${jumped ? 'not zero' : 'zero'}, ` +
        `the PC ${jumped ? `jumps to <b>${arg}</b>` : `continues to <b>${row.pc}</b>`}.`;
    }
    case 'HLT':
      return 'Stop the machine. The program is finished.';
    default:
      return `Execute <b>${text}</b>.`;
  }
}

function changeChips(r, c) {
  const row = r.rows[c - 1];
  const prev = c > 1 ? r.rows[c - 2] : null;
  const labels = { pc: 'PC', ir: 'IR', acc: 'ACC', mar: 'MAR', mdr: 'MDR' };
  const chips = [];
  ['pc', 'ir', 'mar', 'mdr', 'acc'].forEach(k => {
    const before = prev ? prev[k] : 0;
    if (row[k] !== before) chips.push(`<span class="chip"><b>${labels[k]}</b> ${before} &rarr; ${row[k]}</span>`);
  });
  const memories = r.arch === 'vn'
    ? [['M', row.imem, prev ? prev.imem : null]]
    : [['I-M', row.imem, prev ? prev.imem : null], ['D-M', row.dmem, prev ? prev.dmem : null]];
  memories.forEach(([label, arr, old]) => {
    arr.forEach((v, a) => {
      const before = old ? old[a] : v;
      if (v !== before) chips.push(`<span class="chip"><b>${label}[${a}]</b> ${before} &rarr; ${v}</span>`);
    });
  });
  const shown = chips.slice(0, 8);
  if (chips.length > shown.length) shown.push(`<span class="chip">+${chips.length - shown.length} more</span>`);
  return shown;
}

function draw() {
  const container = $('machines');
  container.classList.add('stepping');
  $('status').textContent = results.length ? `Cycle ${cycle} of ${lastCycle()}` : '';
  $('machines').innerHTML = results.map(machine).join('');
  requestAnimationFrame(() => container.classList.remove('stepping'));
  const done = results.length && cycle === lastCycle();
  const guess = Number($('predict').value);
  const target = results.length ? results[results.length - 1].cycles : 0;
  $('verdict').textContent = done && guess ? (guess === target ? 'Your prediction is right.' : `Actual: ${target}`) : '';
  document.querySelectorAll('.scroll').forEach(el => el.scrollTop = el.scrollHeight);
}

function machine(r) {
  const c = Math.min(cycle, r.cycles);
  const zero = { pc: 0, ir: 0, imar: 0, imdr: 0, mar: 0, mdr: 0, acc: 0, actions: ['Press Step to start'] };
  const init = () => {
    const m = Array(Sim.SIZE).fill(0), d = r.arch === 'vn' ? m : Array(Sim.SIZE).fill(0);
    program.code.forEach((w, a) => m[a] = w);
    Object.entries(program.data).forEach(([a, v]) => d[a] = v);
    return { imem: m, dmem: d };
  };
  const now = c ? r.rows[c - 1] : { ...zero, ...init() };
  const prev = c > 1 ? r.rows[c - 2] : { ...zero, ...init() };
  const vn = r.arch === 'vn';
  const keys = vn ? ['pc', 'ir', 'mar', 'mdr', 'acc'] : ['pc', 'ir', 'imar', 'imdr', 'mar', 'mdr', 'acc'];
  const label = k => ({ imar: 'I-MAR', imdr: 'I-MDR', mar: vn ? 'MAR' : 'D-MAR', mdr: vn ? 'MDR' : 'D-MDR' }[k] || k.toUpperCase());
  const tooltips = { pc: 'Program Counter – address of the next instruction', ir: 'Instruction Register – current instruction being executed', imar: 'Instruction Memory Address Register', imdr: 'Instruction Memory Data Register', mar: 'Memory Address Register – address sent to memory', mdr: 'Memory Data Register – value going to / from memory', acc: 'Accumulator – the one working register' };
  const regs = keys.map(k => `<div class="reg ${now[k] !== prev[k] ? 'changed' : ''}" title="${tooltips[k] || ''}"><b>${label(k)}</b>${now[k]}</div>`).join('');
  const mem = (arr, old, markPc) => '<div class="mem">' + arr.map((v, a) => {
    const isCode = markPc && a < program.code.length;
    let text = v;
    if (isCode) { try { text = Sim.decode(v).text; } catch (e) { /* ignore */ } }
    return `<div class="${markPc && a === now.pc ? 'pc ' : ''}${v !== old[a] ? 'used' : ''}"><small>${a}</small>${text}</div>`;
  }).join('') + '</div>';
  const sharedCap = '<p class="hint">32 boxes. Blue outline = PC. Yellow = changed this cycle. Code boxes show the decoded instruction.</p>';
  const splitCap = '<p class="hint">32 boxes each. Blue outline = PC. Yellow = changed this cycle.</p>';
  const memories = vn
    ? `<h4>Shared memory (instructions + data)</h4>${sharedCap}${mem(now.imem, prev.imem, true)}`
    : `<h4>Instruction memory</h4>${splitCap}${mem(now.imem, prev.imem, true)}
       <h4>Data memory</h4>${splitCap}${mem(now.dmem, prev.dmem, false)}`;
  const trace = r.rows.slice(0, c).map(x => `<tr class="${x.conflict ? 'conflict' : ''}"><td>${x.cycle}</td>
    <td>${x.actions.join('<br>')}</td><td>${x.pc}</td><td>${x.ir}</td><td>${x.mar}</td><td>${x.mdr}</td><td>${x.acc}</td>
    <td>${Object.keys(program.data).map(a => a + ':' + x.dmem[a]).join(' ')}</td></tr>`).join('');
  const done = c === r.cycles;
  const ex = explainCycle(r, c);
  const regHint = vn
    ? 'PC = next address &middot; IR = current instruction &middot; ACC = working register &middot; MAR / MDR = address / value on the bus'
    : 'PC = next address &middot; IR = current instruction &middot; ACC = working register &middot; I-MAR / I-MDR = instruction address / value &middot; D-MAR / D-MDR = data address / value';
  return `<div class="machine card"><h3>${vn ? 'Von Neumann: 1 bus' : 'Harvard: 2 buses'}</h3>
    <div class="regs">${regs}</div>
    <p class="hint reg-hint">${regHint}</p>
    <div class="now ${ex.conflict ? 'is-conflict' : ''}">
      <div class="now-head"><span>Cycle ${c}${c ? ` of ${r.cycles}` : ''}</span>
        ${ex.conflict ? '<span class="tag">bus conflict</span>' : ''}</div>
      <p>${ex.text}</p>
      ${ex.chips.length ? `<div class="chips">${ex.chips.join('')}</div>` : ''}
    </div>
    <div class="bus ${now.conflict ? 'conflict' : ''}">${now.actions.join(' | ')}</div>${memories}
    <h4>Cycle-by-cycle trace</h4>
    <p class="hint">One row per cycle. Red rows are bus conflicts where the next fetch had to wait.</p>
    <div class="scroll"><table><tr><th>Cycle</th><th>Action</th><th>PC</th><th>IR</th>
    <th>${vn ? 'MAR' : 'D-MAR'}</th><th>${vn ? 'MDR' : 'D-MDR'}</th><th>ACC</th><th>Data</th></tr>${trace}</table></div>
    <p>${done ? `<b>Total: ${r.cycles} cycles</b> for ${r.instructions} instructions
      (${r.sequentialCycles} without overlap). Bus conflicts: ${r.conflicts}.` : 'Run to the end to see totals.'}</p></div>`;
}

/* ---------- pipeline ---------- */
function drawPipeline() {
  const n = Math.floor(Number($('n').value));
  if (!(n >= 1 && n <= 1000)) { $('speed').textContent = 'Enter N from 1 to 1000.'; $('diagram').innerHTML = ''; return; }
  const p = Sim.pipeline(n);
  const names = results.length ? results[0].executed : [];
  const shown = Math.min(n, 30);                       // diagram is limited to 30 rows
  const total = shown + 4;
  pCycle = Math.min(total, Math.max(1, pCycle));
  $('speed').innerHTML = `N = ${n}. Non-pipelined: 5 x ${n} = <b>${p.nonPipelined}</b> cycles.
    Pipelined: 5 + ${n} - 1 = <b>${p.cycles}</b> cycles. Speedup = <b>${p.speedup.toFixed(3)}</b>
    ${n > 30 ? '<br>Diagram shows the first 30 instructions.' : ''}`;
  const cols = Array.from({ length: total }, (_, c) => c + 1);
  $('diagram').innerHTML = '<tr><th>Instruction</th>' + cols.map(c => `<th>C${c}</th>`).join('') + '</tr>' +
    Array.from({ length: shown }, (_, i) => `<tr><th>I${i + 1} ${names[i] || ''}</th>` + cols.map(c => {
      const s = c <= pCycle ? Sim.stageAt(i, c) : '';
      return `<td class="${s}">${s}</td>`;
    }).join('') + '</tr>').join('');
}

/* ---------- comparison panel ---------- */
function renderCompare() {
  let live = '';
  if (program) {
    try {
      const vn = Sim.simulate(program, 'vn');
      const hv = Sim.simulate(program, 'harvard');
      const saved = vn.cycles - hv.cycles;
      const pct = vn.cycles ? Math.round((saved / vn.cycles) * 100) : 0;
      live = `<h3>Current program: ${$('example').value}</h3>
        <div class="compare-live">
          <div class="compare-card"><h4>Von Neumann</h4><p class="big">${vn.cycles}</p>
            <p>cycles</p><p class="hint">${vn.conflicts} bus conflict${vn.conflicts === 1 ? '' : 's'}</p></div>
          <div class="compare-card"><h4>Harvard</h4><p class="big">${hv.cycles}</p>
            <p>cycles</p><p class="hint">${hv.conflicts} bus conflict${hv.conflicts === 1 ? '' : 's'}</p></div>
          <div class="compare-card save"><h4>Harvard saves</h4><p class="big">${saved}</p>
            <p>cycles (${pct}%)</p><p class="hint">on this program</p></div>
        </div>`;
    } catch (e) {
      live = `<p class="error">${e.message}</p>`;
    }
  }
  $('compare').innerHTML = live + `<h3>Design trade-offs</h3><div class="scroll"><table>
    <tr><th>Point</th><th>Von Neumann</th><th>Harvard</th><th>Modified Harvard</th></tr>
    <tr><th>Buses to CPU</th><td>1 shared</td><td>2 (instruction, data)</td><td>2 to L1 caches, shared further out</td></tr>
    <tr><th>Relative cost</th><td>Low</td><td>Higher</td><td>Higher (cache hardware)</td></tr>
    <tr><th>Flexibility</th><td>High: memory split as needed</td><td>Lower: fixed split</td><td>High</td></tr>
    <tr><th>Fetch and data together</th><td>No</td><td>Yes</td><td>Yes, on L1 hits</td></tr>
    <tr><th>Typical use</th><td>Simple general-purpose computers</td><td>DSPs, many microcontrollers</td><td>Desktop, laptop and phone processors</td></tr>
  </table></div>`;
}

/* ---------- controls ---------- */
function setMode(m) {
  mode = m;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.mode === m));
  $('runner').hidden = !(m === 'vn' || m === 'harvard');
  $('pipeline').hidden = m !== 'pipeline';
  $('compare').hidden = m !== 'compare';
  $('editor').hidden = m === 'pipeline';
  renderContext();
  load();
  if (m === 'pipeline' && results.length) { $('n').value = results[0].instructions; drawPipeline(); }
}
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => setMode(b.dataset.mode));
$('example').innerHTML = Object.keys(Sim.PROGRAMS).map(k => `<option>${k}</option>`).join('');
function pick() {
  $('source').value = Sim.PROGRAMS[$('example').value];
  $('predict').value = '';
  $('verdict').textContent = '';
  setMode(mode);
}
$('example').onchange = pick;
$('source').oninput = () => {
  $('dirty').textContent = $('source').value === loadedSource
    ? '' : 'Unsaved edits \u2014 press Load program to update the simulation.';
};
$('loadBtn').onclick = () => setMode(mode);
$('step').onclick = () => move(1);
$('back').onclick = () => move(-1);
$('reset').onclick = () => { stop(); cycle = 0; draw(); };
$('run').onclick = () => {
  if (timer) return stop();
  timer = setInterval(() => { move(1); if (cycle >= lastCycle()) stop(); }, 500);
};
$('predict').oninput = draw;
$('n').oninput = () => { pCycle = 1; drawPipeline(); };
$('pStep').onclick = () => { pCycle++; drawPipeline(); };
$('pBack').onclick = () => { pCycle--; drawPipeline(); };
$('pAll').onclick = () => { pCycle = 34; drawPipeline(); };

/* ---------- guide + keyboard ---------- */
(function () {
  const guide = $('guide');
  if (store.get('spm-guide') === 'closed') guide.open = false;
  guide.addEventListener('toggle', () => store.set('spm-guide', guide.open ? 'open' : 'closed'));
})();

document.addEventListener('keydown', e => {
  if ($('simulation').hidden) return;
  const tag = e.target.tagName;
  if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'SUMMARY', 'A'].includes(tag)) return;
  if (mode === 'vn' || mode === 'harvard') {
    if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
    else if (e.code === 'Space') { e.preventDefault(); $('run').click(); }
  } else if (mode === 'pipeline') {
    if (e.key === 'ArrowRight') { e.preventDefault(); pCycle++; drawPipeline(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); pCycle--; drawPipeline(); }
  }
});

pick();
window.onhashchange = showPage;
showPage();

/* ---------- dark mode ---------- */
(function () {
  const btn = document.createElement('button');
  btn.id = 'themeToggle';
  btn.className = 'theme-toggle';
  btn.title = 'Toggle dark mode';
  btn.textContent = '🌙';
  btn.onclick = () => {
    const isDark = document.body.classList.toggle('dark');
    btn.textContent = isDark ? '☀️' : '🌙';
    store.set('theme', isDark ? 'dark' : 'light');
  };
  if (store.get('theme') === 'dark') {
    document.body.classList.add('dark');
    btn.textContent = '☀️';
  }
  document.querySelector('header').appendChild(btn);
})();
