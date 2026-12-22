# Rally Zero

An arcade paddle duel against a tabular Q-learning agent. Challenge four checkpoints, spectate an AI match or rerun the evaluation in your browser. The game runs locally on the device after loading. No account, external API, paid inference service or training data download is needed.

![Rally Zero court](arena.jpg)

## Play

Open index.html directly, or run the following from this folder and visit http://127.0.0.1:3091.

    python -m http.server 3091 --bind 127.0.0.1

Defend the cyan goal with W and S, arrow keys or a vertical drag anywhere on the court. Return the disc near the tip of your paddle for a steeper shot. First to five wins. Space pauses or resumes. Replay shows the previous point at fixed speed, capped at the last 320 ticks. AI vs AI puts Rookie on the left and the selected model on the right.

## Training lab

![Evaluation dashboard](training.jpg)

One episode simulates an incoming shot. The 42,000 states encode ticks to impact (1–20), disc height (0–24), vertical speed (−2, −1, 1, 2) and paddle center (2–22). Actions are up, hold and down. The agent receives +1 for a return or −1 for a miss, minus 0.01 times final distance. Intermediate moves cost 0.001 times distance. Discount is 0.965 and exploration falls from 0.90 to 0.10. The update rate is the greater of 0.12 and the inverse square root of state-action visits.

Training uses seed 71923. Each checkpoint is evaluated greedily on the same 5,000 shots from seed 9981. Policy actions are packed at two bits per state for browser inference. The zero checkpoint holds still because ties favor hold.

| Checkpoint | Training episodes | Returns | Return rate |
| --- | ---: | ---: | ---: |
| Idle | 0 | 1,023 | 20.46% |
| Rookie | 20,000 | 2,849 | 56.98% |
| Vector | 200,000 | 3,773 | 75.46% |
| Nova | 800,000 | 3,799 | 75.98% |

The benchmark includes physically unreachable shots. The improvement of 55.52 percentage points is specific to the simulator and this test sequence. It does not estimate a win rate against people. Match rallies use the trained policy with a reaction window that shortens over time. Human players can move up to two rows per tick. The agents do not retrain while playing.

## Reproduce

Use Node.js 22 or newer. No npm packages are required.

    node train.cjs
    node --test test.cjs

Training regenerates model.js. Tests verify the state mapping, wall physics, action bounds and exact replay of each exported checkpoint. The training dashboard shows the recorded curve and can rerun the benchmark for each model in the browser.

## Implementation

- physics.js implements the shared discrete simulator.
- train.cjs runs Q-learning and exports the policy snapshots.
- game.js handles matches, touch and keyboard controls, replay, synthesized sound and dashboard evaluation.
- art.js draws a procedural skyline and perspective court with Canvas 2D.
- Vercel serves the static game. No cloud training job or multiplayer backend is required.
