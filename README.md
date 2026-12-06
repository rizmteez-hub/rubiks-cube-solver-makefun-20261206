# Middle-G1 Rubik's Cube Solver

Deterministic Half-Turn Metric (HTM) Rubik's Cube solver built for the `rubiks-cube-solver-01-run-20261206` make.fun bounty.

## Algorithm

Instead of standard Two-Phase search (which requires the $G_1$ subgroup block at the end of a solution), this solver searches **Middle-$G_1$ decompositions** $C \cdot S_1 \cdot S_2(G_1) \cdot S_3 = I$ across all 6 symmetric views (3 axes $\times$ forward/inverse):

- **Exact 16-fold $D_{4h}$ Symmetry-Reduced Phase-1 Pruning**: 64,430 `FlipUDSlice` classes $\times$ 2,187 `Twist` states packed into 4-bit nibbles (70.4 MB, exact for $d = 0..9$).
- **64 KB L1/L2-Cache Pre-Filter (`CLS_DIST`)** & zero-`PRUN` bottom-level (`rem1 = 1`) move check.
- **Zero-Slack Tiering & Wave-Prioritized Deterministic Global Node Scheduler**: Allocates a fixed deterministic node budget across all 10 instances (no wall-clock cutoffs, byte-for-byte deterministic).

## Requirements

- Node.js 22+ (zero external dependencies; standard `node:fs` and `node:path` only).

## Usage

```bash
MAKEFUN_INPUT_DIR=/path/to/input MAKEFUN_OUTPUT_DIR=/path/to/output node main.ts
```

With the official competition kit:

```bash
node cli/makefun.mjs grade-local --kit . --bot /path/to/this-repo --driver process
```
