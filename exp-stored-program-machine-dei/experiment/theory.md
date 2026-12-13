### 1. Meet the machine

Picture a clerk at a small desk next to a storeroom.

- The **clerk** is the **CPU** (processor). He does the work, but only one small thing at a time.
- The **storeroom** is **memory**: 32 numbered boxes, from 0 to 31. Each box holds one number.
- The **corridor** between them is the **bus**. Everything travels along it.

### 2. The stored-program idea

The clerk's instructions are not in his head. They are written on slips and kept in the same kind of boxes as the figures he works with. In a computer, an instruction is just a number.

> Number = operation code × 100 + box number.<br>
> The operation code for ADD is 3, so **ADD 20** is stored as **320**.

Because an instruction is a number, a program can read it, add 1 to it and store it back. 320 becomes 321, which means **ADD 21**. The program has rewritten itself.

### 3. The clerk's notepads (registers)

Registers are tiny, very fast storage spots inside the CPU.

| Register | Question it answers |
|---|---|
| **PC** (program counter) | Which box has my next instruction? |
| **IR** (instruction register) | Which instruction am I doing? |
| **MAR** (memory address register) | Which box am I going to? |
| **MDR** (memory data register) | What am I carrying? |
| **ACC** (accumulator) | What is my running total? |

### 4. The three-step routine

1. **Fetch:** go to the box named by PC, copy the instruction into IR, then move PC to the next box.
2. **Decode:** read it. In 320, the 3 means "add" and the 20 means "box 20".
3. **Execute:** do it. Here, add the number in box 20 to ACC.

Each step takes one tick of the clock, called a **cycle**. To save time, the machine tries to fetch the next instruction while it is still executing the current one.

### 5. The instructions you can use

| Instruction | Plain meaning |
|---|---|
| LOAD a | Copy box a into ACC |
| STORE a | Copy ACC into box a |
| ADD a / SUB a | Add or subtract box a |
| LOADI n | Put the number n into ACC |
| ADDI n / SUBI n | Add or subtract the number n |
| JMP a | Jump to the instruction in box a |
| JNZ a | Jump only if ACC is not zero |
| HLT | Stop |

LOAD 20 means "fetch what is *inside* box 20". LOADI 20 means "use the number 20 itself".

### 6. One corridor or two?

Sections 1–5 used a storeroom-and-corridor story. The same idea has a formal name: **computer architecture**. The two classic designs are **Von Neumann** and **Harvard**.

#### Von Neumann architecture

**Definition:** A computer architecture in which both instructions and data are stored in the same memory and share a common bus.

**Important points**

- Uses a single memory for instructions and data.
- Instructions and data share the same bus.
- The CPU consists of the ALU, Control Unit and registers.
- Follows the Fetch–Decode–Execute cycle.
- Simple design and comparatively less expensive.
- Suffers from the **Von Neumann bottleneck** due to the shared bus.

**Example:** Traditional general-purpose computer systems.

**In the corridor story:** one storeroom and one corridor. Instructions and figures share both. While the clerk is carrying a figure, he cannot also collect the next instruction, so it must wait. This is a **bus conflict**. In the simulator, these appear as the red rows in the Von Neumann trace.

![Von Neumann Architecture](images/von_neuman.png.webp)

> **Fig. 1:** Von Neumann Architecture — a single shared memory and bus for both instructions and data. *(Source: Adapted from Patterson & Hennessy, Computer Organization and Design)*

#### Harvard architecture

**Definition:** A computer architecture in which instructions and data are stored in separate memories with separate buses.

**Important points**

- Uses separate memories for instructions and data.
- Has separate buses for instruction and data transfer.
- Allows simultaneous instruction fetching and data access.
- Provides faster data processing in many applications.
- Hardware design is comparatively complex.
- Reduces the Von Neumann bottleneck.

**Example:** Digital Signal Processors (DSPs) and many microcontrollers.

**In the corridor story:** two storerooms and two corridors, one for instructions and one for figures. Both trips can happen in the same cycle. It is faster but needs more hardware.

![Harvard Architecture](images/harvard_architecture.png)

> **Fig. 2:** Harvard Architecture — separate memories and dedicated buses for instructions and data. *(Source: Adapted from Stallings, Computer Organization and Architecture)*

The catch: in a strict Harvard machine, STORE writes only to the data storeroom. So a program cannot rewrite its own instructions.

**Modified Harvard** is the middle path used in most laptop and phone processors: separate small, fast stores (caches) close to the CPU, with one shared main memory behind them.

#### Von Neumann vs Harvard at a glance

| Basis | Von Neumann | Harvard |
|---|---|---|
| Memory | Single memory | Separate memories |
| Buses | Single shared bus | Separate buses |
| Instruction and data | Stored together | Stored separately |
| Speed | Comparatively slower | Generally faster |
| Simultaneous access | Not generally possible | Possible |
| Complexity | Simple | More complex |
| Cost | Comparatively lower | Can be higher |
| Bottleneck | Present | Reduced |

#### Key concepts

- **Von Neumann** = One memory + One shared bus.
- **Harvard** = Two memories + Two separate buses.
- **Von Neumann bottleneck** = Limited data transfer because instructions and data share the same bus.
- **Harvard advantage** = Simultaneous instruction fetching and data access.

### 7. The pipeline: an assembly line

Think of washing clothes. You do not wait for one load to be washed, dried and folded before washing the next. A processor does the same with five stations:

| Stage | What happens |
|---|---|
| IF | Fetch the instruction |
| ID | Decode it |
| EX | Calculate |
| MEM | Use data memory |
| WB | Write the result back |

The first instruction needs 5 cycles. After that, one more finishes every cycle. For N instructions:

> Without pipeline: 5 × N cycles<br>
> With pipeline: 5 + (N − 1) cycles<br>
> Speedup = (5 × N) / (N + 4)

For N = 10: 50 cycles against 14, a speedup of about 3.57. As N grows the speedup gets close to 5 but never reaches it.

This lab assumes an **ideal** pipeline: no instruction ever has to wait for another. Real processors sometimes do, and these delays are called hazards or stalls.
