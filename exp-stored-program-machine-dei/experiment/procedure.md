### Procedure

Do the steps in order. At each one, **guess first, then check**. Take the pretest before you begin. Every tab has a **tab guide** card, the **Cycle N** card explains each micro-step in plain English, and **Check the expected result** reveals the final values when you want to confirm your guess.

### Part A: Your first program (Von Neumann)

1. Open **Simulation** and read the **Start here** guide (open it if it is collapsed). Then choose the **Von Neumann** tab and the example **Add two numbers**.
2. Read the program description. It takes the 5 in box 20, adds the 7 in box 21 and stores the answer in box 22.
3. Type your guess in **My predicted total cycles**.
4. Press **Step** three times. Watch one full fetch, decode and execute. Changed registers turn yellow and the **Cycle N** card explains what happened.
5. Keep stepping to the end. Use **Back** if you miss something.
6. Check: box 22 should hold 12. Note the total cycles and bus conflicts. Open **Check the expected result** to confirm.

### Part B: Open the second door (Harvard)

1. Choose the **Harvard (side by side)** tab and press **Run / Pause**.
2. Look for red rows in the von Neumann trace. Which instructions caused them?
3. Compare the two totals. Where did Harvard save time?
4. Now load **Countdown loop**. Why is the gap between the machines so small this time?

### Part C: A program that rewrites itself

1. Load **Self-modifying array sum**. It tries to add 5, 7 and 9.
2. Step slowly and watch the instruction in box 1.
3. Run to the end. Compare box 23 on both machines and explain why the answers differ.

### Part D: Make your own change

1. Load **Add two numbers** and change **@21 7** to **@21 10**. Predict box 22, then press **Load program** and run.
2. Add a second **ADD 20** line before STORE. Predict the new cycle counts, then check.
3. Write a program of your own that subtracts two numbers. Finish it with HLT.

### Part E: The assembly line (Pipeline)

1. Choose the **Pipeline** tab and set N to 4.
2. Press **Step one cycle** repeatedly and watch instructions move through the stages.
3. Try N = 10 and N = 100. Write down each speedup. What number is it approaching?
4. Open the **Compare** tab, then take the posttest.

### Record your observations

| Program | My guess | Von Neumann | Harvard |
|---|---|---|---|
| Add two numbers | | | |
| Countdown loop | | | |
| Self-modifying sum | | | |
