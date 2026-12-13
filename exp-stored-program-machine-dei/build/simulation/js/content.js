/* eslint-disable no-unused-vars -- PAGES and QUIZ are used by app.js */
/* All page text and quiz questions. Edit this file to change wording. */
const PAGES = {
  Aim: `<h2>Aim</h2>
    <p>Have you ever wondered what a computer is really doing when it "runs a program"? In this lab you will
    open up a tiny computer and watch it work, one step at a time.</p>
    <div class="card"><b>You will explore three questions:</b>
      <ol>
        <li>Where does a computer keep its instructions, and can a program change them?</li>
        <li>Why does it help to have separate paths for instructions and data?</li>
        <li>How can a computer finish more work without making any single step faster?</li>
      </ol></div>
    <h3>By the end you will be able to</h3>
    <ul>
      <li>Follow an instruction through fetch, decode and execute.</li>
      <li>Say what PC, IR, MAR, MDR and ACC are holding at any moment.</li>
      <li>Explain the difference between von Neumann and Harvard machines.</li>
      <li>Spot a bus conflict and count the cycles it costs.</li>
      <li>Read a pipeline diagram and calculate the speedup.</li>
    </ul>
    <p><b>Before you start:</b> you only need to know how to add and subtract. No earlier knowledge of computer
    architecture is assumed.</p>`,

  Theory: `<h2>Theory</h2>
    <h3>1. Meet the machine</h3>
    <p>Picture a clerk at a small desk next to a storeroom.</p>
    <ul>
      <li>The <b>clerk</b> is the <b>CPU</b> (processor). He does the work, but only one small thing at a time.</li>
      <li>The <b>storeroom</b> is <b>memory</b>: 32 numbered boxes, from 0 to 31. Each box holds one number.</li>
      <li>The <b>corridor</b> between them is the <b>bus</b>. Everything travels along it.</li>
    </ul>

    <h3>2. The stored-program idea</h3>
    <p>The clerk's instructions are not in his head. They are written on slips and kept in the same kind of boxes
    as the figures he works with. In a computer, an instruction is just a number.</p>
    <p class="card">Number = operation code x 100 + box number.<br>
      The operation code for ADD is 3, so <b>ADD 20</b> is stored as <b>320</b>.</p>
    <p>Because an instruction is a number, a program can read it, add 1 to it and store it back. 320 becomes 321,
    which means <b>ADD 21</b>. The program has rewritten itself.</p>

    <h3>3. The clerk's notepads (registers)</h3>
    <p>Registers are tiny, very fast storage spots inside the CPU.</p>
    <table>
      <tr><th>Register</th><th>Question it answers</th></tr>
      <tr><td><b>PC</b> (program counter)</td><td>Which box has my next instruction?</td></tr>
      <tr><td><b>IR</b> (instruction register)</td><td>Which instruction am I doing?</td></tr>
      <tr><td><b>MAR</b> (memory address register)</td><td>Which box am I going to?</td></tr>
      <tr><td><b>MDR</b> (memory data register)</td><td>What am I carrying?</td></tr>
      <tr><td><b>ACC</b> (accumulator)</td><td>What is my running total?</td></tr>
    </table>

    <h3>4. The three-step routine</h3>
    <ol>
      <li><b>Fetch:</b> go to the box named by PC, copy the instruction into IR, then move PC to the next box.</li>
      <li><b>Decode:</b> read it. In 320, the 3 means "add" and the 20 means "box 20".</li>
      <li><b>Execute:</b> do it. Here, add the number in box 20 to ACC.</li>
    </ol>
    <p>Each step takes one tick of the clock, called a <b>cycle</b>. To save time, the machine tries to fetch the
    next instruction while it is still executing the current one.</p>

    <h3>5. The instructions you can use</h3>
    <table>
      <tr><th>Instruction</th><th>Plain meaning</th></tr>
      <tr><td>LOAD a</td><td>Copy box a into ACC</td></tr>
      <tr><td>STORE a</td><td>Copy ACC into box a</td></tr>
      <tr><td>ADD a / SUB a</td><td>Add or subtract box a</td></tr>
      <tr><td>LOADI n</td><td>Put the number n into ACC</td></tr>
      <tr><td>ADDI n / SUBI n</td><td>Add or subtract the number n</td></tr>
      <tr><td>JMP a</td><td>Jump to the instruction in box a</td></tr>
      <tr><td>JNZ a</td><td>Jump only if ACC is not zero</td></tr>
      <tr><td>HLT</td><td>Stop</td></tr>
    </table>
    <p>LOAD 20 means "fetch what is <i>inside</i> box 20". LOADI 20 means "use the number 20 itself".</p>

    
    <h3>6. One corridor or two?</h3>
    <p>Sections 1&ndash;5 used a storeroom-and-corridor story. The same idea has a formal name:
    <b>computer architecture</b>. The two classic designs are <b>Von Neumann</b> and <b>Harvard</b>.</p>

    <h4>Von Neumann architecture</h4>
    <p><b>Definition:</b> A computer architecture in which both instructions and data are stored in the same
    memory and share a common bus.</p>
    <p><b>Important points</b></p>
    <ul>
      <li>Uses a single memory for instructions and data.</li>
      <li>Instructions and data share the same bus.</li>
      <li>The CPU consists of the ALU, Control Unit and registers.</li>
      <li>Follows the Fetch&ndash;Decode&ndash;Execute cycle.</li>
      <li>Simple design and comparatively less expensive.</li>
      <li>Suffers from the <b>Von Neumann bottleneck</b> due to the shared bus.</li>
    </ul>
    <p><b>Example:</b> Traditional general-purpose computer systems.</p>
    <p><b>In the corridor story:</b> one storeroom and one corridor. Instructions and figures share both. While the
    clerk is carrying a figure, he cannot also collect the next instruction, so it must wait. This is a
    <b>bus conflict</b>. In the simulator, these appear as the red rows in the Von Neumann trace.</p>

    <figure style="text-align: center; margin: 16px 0;">
      <img src="images/von_neuman.png.webp" alt="Von Neumann Architecture" style="max-width: 100%; height: auto;">
      <figcaption style="font-size: 0.9em; color: #555; margin-top: 6px;">
        <b>Fig. 1:</b> Von Neumann Architecture — a single shared memory and bus for both instructions and data. <i>(Source: Adapted from Patterson &amp; Hennessy, Computer Organization and Design)</i>
      </figcaption>
    </figure>

    <h4>Harvard architecture</h4>
    <p><b>Definition:</b> A computer architecture in which instructions and data are stored in separate memories
    with separate buses.</p>
    <p><b>Important points</b></p>
    <ul>
      <li>Uses separate memories for instructions and data.</li>
      <li>Has separate buses for instruction and data transfer.</li>
      <li>Allows simultaneous instruction fetching and data access.</li>
      <li>Provides faster data processing in many applications.</li>
      <li>Hardware design is comparatively complex.</li>
      <li>Reduces the Von Neumann bottleneck.</li>
    </ul>
    <p><b>Example:</b> Digital Signal Processors (DSPs) and many microcontrollers.</p>
    <p><b>In the corridor story:</b> two storerooms and two corridors, one for instructions and one for figures.
    Both trips can happen in the same cycle. It is faster but needs more hardware.</p>

    <figure style="text-align: center; margin: 16px 0;">
      <img src="images/harvard_architecture.png" alt="Harvard Architecture" style="max-width: 100%; height: auto;">
      <figcaption style="font-size: 0.9em; color: #555; margin-top: 6px;">
        <b>Fig. 2:</b> Harvard Architecture — separate memories and dedicated buses for instructions and data. <i>(Source: Adapted from Stallings, Computer Organization and Architecture)</i>
      </figcaption>
    </figure>

    <p>The catch: in a strict Harvard machine, STORE writes only to the data storeroom. So a program cannot rewrite
    its own instructions.</p>
    <p><b>Modified Harvard</b> is the middle path used in most laptop and phone processors: separate small, fast
    stores (caches) close to the CPU, with one shared main memory behind them.</p>

    <h4>Von Neumann vs Harvard at a glance</h4>
    <table>
      <tr><th>Basis</th><th>Von Neumann</th><th>Harvard</th></tr>
      <tr><td>Memory</td><td>Single memory</td><td>Separate memories</td></tr>
      <tr><td>Buses</td><td>Single shared bus</td><td>Separate buses</td></tr>
      <tr><td>Instruction and data</td><td>Stored together</td><td>Stored separately</td></tr>
      <tr><td>Speed</td><td>Comparatively slower</td><td>Generally faster</td></tr>
      <tr><td>Simultaneous access</td><td>Not generally possible</td><td>Possible</td></tr>
      <tr><td>Complexity</td><td>Simple</td><td>More complex</td></tr>
      <tr><td>Cost</td><td>Comparatively lower</td><td>Can be higher</td></tr>
      <tr><td>Bottleneck</td><td>Present</td><td>Reduced</td></tr>
    </table>

    <h4>Key concepts</h4>
    <ul>
      <li><b>Von Neumann</b> = One memory + One shared bus.</li>
      <li><b>Harvard</b> = Two memories + Two separate buses.</li>
      <li><b>Von Neumann bottleneck</b> = Limited data transfer because instructions and data share the same bus.</li>
      <li><b>Harvard advantage</b> = Simultaneous instruction fetching and data access.</li>
    </ul>


    <h3>7. The pipeline: an assembly line</h3>
    <p>Think of washing clothes. You do not wait for one load to be washed, dried and folded before washing the
    next. A processor does the same with five stations:</p>
    <table>
      <tr><th>Stage</th><th>What happens</th></tr>
      <tr><td>IF</td><td>Fetch the instruction</td></tr>
      <tr><td>ID</td><td>Decode it</td></tr>
      <tr><td>EX</td><td>Calculate</td></tr>
      <tr><td>MEM</td><td>Use data memory</td></tr>
      <tr><td>WB</td><td>Write the result back</td></tr>
    </table>
    <p>The first instruction needs 5 cycles. After that, one more finishes every cycle. For N instructions:</p>
    <p class="card">Without pipeline: 5 x N cycles<br>With pipeline: 5 + (N - 1) cycles<br>
      Speedup = (5 x N) / (N + 4)</p>
    <p>For N = 10: 50 cycles against 14, a speedup of about 3.57. As N grows the speedup gets close to 5 but never
    reaches it.</p>
    <p>This lab assumes an <b>ideal</b> pipeline: no instruction ever has to wait for another. Real processors
    sometimes do, and these delays are called hazards or stalls.</p>`,

  Procedure: `<h2>Procedure</h2>
    <p>Do the steps in order. At each one, <b>guess first, then check</b>. Take the pretest before you begin.
      Every tab has a <b>tab guide</b> card, the <b>Cycle N</b> card explains each micro-step in plain English,
      and <b>Check the expected result</b> reveals the final values when you want to confirm your guess.</p>

    <h3>Part A: Your first program (Von Neumann)</h3>
    <ol>
      <li>Open <b>Simulation</b> and read the <b>Start here</b> guide (open it if it is collapsed).
        Then choose the <b>Von Neumann</b> tab and the example <b>Add two numbers</b>.</li>
      <li>Read the program description. It takes the 5 in box 20, adds the 7 in box 21 and stores the answer in box 22.</li>
      <li>Type your guess in <b>My predicted total cycles</b>.</li>
      <li>Press <b>Step</b> three times. Watch one full fetch, decode and execute. Changed registers turn yellow
        and the <b>Cycle N</b> card explains what happened.</li>
      <li>Keep stepping to the end. Use <b>Back</b> if you miss something.</li>
      <li>Check: box 22 should hold 12. Note the total cycles and bus conflicts.
        Open <b>Check the expected result</b> to confirm.</li>
    </ol>

    <h3>Part B: Open the second door (Harvard)</h3>
    <ol>
      <li>Choose the <b>Harvard (side by side)</b> tab and press <b>Run / Pause</b>.</li>
      <li>Look for red rows in the von Neumann trace. Which instructions caused them?</li>
      <li>Compare the two totals. Where did Harvard save time?</li>
      <li>Now load <b>Countdown loop</b>. Why is the gap between the machines so small this time?</li>
    </ol>

    <h3>Part C: A program that rewrites itself</h3>
    <ol>
      <li>Load <b>Self-modifying array sum</b>. It tries to add 5, 7 and 9.</li>
      <li>Step slowly and watch the instruction in box 1.</li>
      <li>Run to the end. Compare box 23 on both machines and explain why the answers differ.</li>
    </ol>

    <h3>Part D: Make your own change</h3>
    <ol>
      <li>Load <b>Add two numbers</b> and change <b>@21 7</b> to <b>@21 10</b>. Predict box 22, then press
        <b>Load program</b> and run.</li>
      <li>Add a second <b>ADD 20</b> line before STORE. Predict the new cycle counts, then check.</li>
      <li>Write a program of your own that subtracts two numbers. Finish it with HLT.</li>
    </ol>

    <h3>Part E: The assembly line (Pipeline)</h3>
    <ol>
      <li>Choose the <b>Pipeline</b> tab and set N to 4.</li>
      <li>Press <b>Step one cycle</b> repeatedly and watch instructions move through the stages.</li>
      <li>Try N = 10 and N = 100. Write down each speedup. What number is it approaching?</li>
      <li>Open the <b>Compare</b> tab, then take the posttest.</li>
    </ol>

    <h3>Record your observations</h3>
    <table>
      <tr><th>Program</th><th>My guess</th><th>Von Neumann</th><th>Harvard</th></tr>
      <tr><td>Add two numbers</td><td></td><td></td><td></td></tr>
      <tr><td>Countdown loop</td><td></td><td></td><td></td></tr>
      <tr><td>Self-modifying sum</td><td></td><td></td><td></td></tr>
    </table>`,

  References: `<h2>References</h2><ul>
    <li>D. Patterson and J. Hennessy, Computer Organization and Design.</li>
    <li>W. Stallings, Computer Organization and Architecture.</li>
    <li>J. Hennessy and D. Patterson, Computer Architecture: A Quantitative Approach.</li></ul>`,
  Contributors: `<h2>Contributors</h2>
    <h3>Subject Matter Expert</h3>
    <table>
      <tr><th>SNo.</th><th>Name</th><th>Email</th><th>Institute</th><th>ID</th></tr>
      <tr><td>1</td><td>Prem Prakash Vuppuluri</td>
        <td><a href="mailto:vpremprakash@dei.ac.in">vpremprakash@dei.ac.in</a></td>
        <td>Dayal Bagh Educational Institute</td><td>1</td></tr>
    </table>
    <h3>Developers</h3>
    <table>
      <tr><th>SNo.</th><th>Name</th><th>Email</th><th>Institute</th><th>ID</th></tr>
      <tr><td>1</td><td>Kumkum Singh</td>
        <td><a href="mailto:kumkumsingh17122005@gmail.com">kumkumsingh17122005@gmail.com</a></td>
        <td>Dayal Bagh Educational Institute</td><td>2</td></tr>
      <tr><td>2</td><td>Aradhana Singh</td>
        <td><a href="mailto:singh9936aradhna@gmail.com">singh9936aradhna@gmail.com</a></td>
        <td>Dayal Bagh Educational Institute</td><td>3</td></tr>
    </table>`,
  Feedback: `<h2>Feedback</h2><p>Send comments to the developer: kumkumsingh17122005@gmail.com.</p>`
};

// Each question: [text, [options], index of the correct option]
const QUIZ = {
  Pretest: [
    ['What does the PC hold?', ['Result of the last sum', 'Address of the next instruction', 'Current instruction'], 1],
    ['In a stored-program computer, instructions are kept in', ['Memory, as numbers', 'The keyboard', 'The ALU'], 0],
    ['What is the first step of the instruction cycle?', ['Execute', 'Decode', 'Fetch'], 2],
    ['The accumulator is', ['A register for results', 'A type of bus', 'A disk'], 0],
    ['A bus is', ['A memory cell', 'A shared set of wires for moving information', 'A program'], 1]
  ],
  Posttest: [
    ['Why does von Neumann have fetch/data conflicts?', ['The ALU is slow', 'One bus serves both', 'PC is too small'], 1],
    ['Self-modifying code works in our von Neumann mode because', ['Instructions and data share memory', 'It has two buses', 'ACC is large'], 0],
    ['Cycles for 8 instructions in an ideal 5-stage pipeline?', ['40', '13', '12'], 2],
    ['As N grows very large, ideal speedup approaches', ['1', '5', 'N'], 1],
    ['A modified Harvard processor usually has', ['Split L1 caches and shared main memory', 'No memory', 'One L1 cache and two main memories'], 0]
  ]
};
