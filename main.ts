import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Middle-G1 S1 · S2(G1) · S3 Rubik's Cube Solver (HTM)
// Uses 16-fold D4h symmetry-reduced 4-bit FlipUDSlice x Twist pruning (64,430 x 2,187),
// 64 KB L1-cache FlipUDSlice pre-filter, zero-PRUN rem1=1 fast leaf,
// exact zero-slack + wave-prioritized deterministic global node scheduler.

const FACES = 'URFDLB';
const CF = [
  [8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11],
  [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51],
];
const EF = [
  [5, 10], [7, 19], [3, 37], [1, 46],
  [32, 16], [28, 25], [30, 43], [34, 52],
  [23, 12], [21, 41], [50, 39], [48, 14],
];
const CC = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EC = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];

const BASIC = [
  { cp: [3, 0, 1, 2, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [4, 1, 2, 0, 7, 5, 6, 3], co: [2, 0, 0, 1, 1, 0, 0, 2], ep: [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [1, 5, 2, 3, 0, 4, 6, 7], co: [1, 2, 0, 0, 2, 1, 0, 0], ep: [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
  { cp: [0, 1, 2, 3, 5, 6, 7, 4], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 2, 6, 3, 4, 1, 5, 7], co: [0, 1, 2, 0, 0, 2, 1, 0], ep: [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 1, 3, 7, 4, 5, 2, 6], co: [0, 0, 1, 2, 0, 0, 2, 1], ep: [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] },
];

interface Cubie { cp: number[]; co: number[]; ep: number[]; eo: number[]; }

function mul(a: Cubie, b: Cubie): Cubie {
  const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 8; i++) {
    const k = b.cp[i];
    cp[i] = a.cp[k];
    const oa = a.co[k], ob = b.co[i];
    let o: number;
    if (oa < 3 && ob < 3) o = (oa + ob) % 3;
    else if (oa < 3 && ob >= 3) { o = oa + ob; if (o >= 6) o -= 3; }
    else if (oa >= 3 && ob < 3) { o = oa - ob; if (o < 3) o += 3; }
    else { o = oa - ob; if (o < 0) o += 3; }
    co[i] = o;
  }
  for (let i = 0; i < 12; i++) {
    const k = b.ep[i];
    ep[i] = a.ep[k];
    eo[i] = a.eo[k] ^ b.eo[i];
  }
  return { cp, co, ep, eo };
}

function inv(a: Cubie): Cubie {
  const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 8; i++) {
    const k = a.cp[i];
    cp[k] = i;
    const o = a.co[i];
    co[k] = o >= 3 ? o : (3 - o) % 3;
  }
  for (let i = 0; i < 12; i++) {
    const k = a.ep[i];
    ep[k] = i;
    eo[k] = a.eo[i];
  }
  return { cp, co, ep, eo };
}

const idCubie = (): Cubie => ({
  cp: [0, 1, 2, 3, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0],
  ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
});

const S_URF3: Cubie = {
  cp: [0, 4, 5, 1, 3, 7, 6, 2], co: [1, 2, 1, 2, 2, 1, 2, 1],
  ep: [1, 8, 5, 9, 3, 11, 7, 10, 0, 4, 6, 2], eo: [1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1],
};
const S_F2: Cubie = {
  cp: [5, 4, 7, 6, 1, 0, 3, 2], co: [0, 0, 0, 0, 0, 0, 0, 0],
  ep: [6, 5, 4, 7, 2, 1, 0, 3, 9, 8, 11, 10], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};
const S_U4: Cubie = {
  cp: [3, 0, 1, 2, 7, 4, 5, 6], co: [0, 0, 0, 0, 0, 0, 0, 0],
  ep: [3, 0, 1, 2, 7, 4, 5, 6, 11, 8, 9, 10], eo: [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1],
};
const S_LR2: Cubie = {
  cp: [1, 0, 3, 2, 5, 4, 7, 6], co: [3, 3, 3, 3, 3, 3, 3, 3],
  ep: [2, 1, 0, 3, 6, 5, 4, 7, 9, 8, 11, 10], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};

function cubieEq(a: Cubie, b: Cubie): boolean {
  for (let i = 0; i < 8; i++) if (a.cp[i] !== b.cp[i] || a.co[i] !== b.co[i]) return false;
  for (let i = 0; i < 12; i++) if (a.ep[i] !== b.ep[i] || a.eo[i] !== b.eo[i]) return false;
  return true;
}

const MOVES: Cubie[] = [];
for (let f = 0; f < 6; f++) {
  let c = idCubie();
  for (let p = 0; p < 3; p++) { c = mul(c, BASIC[f]); MOVES.push(c); }
}

const SYM: Cubie[] = [];
const SYM_INV: Cubie[] = [];
{
  let c = idCubie();
  for (let a = 0; a < 2; a++) {
    for (let b = 0; b < 4; b++) {
      for (let d = 0; d < 2; d++) { SYM.push(c); SYM_INV.push(inv(c)); c = mul(c, S_LR2); }
      c = mul(c, S_U4);
    }
    c = mul(c, S_F2);
  }
}

const SYM_MUL = new Uint8Array(256);
const S_INV_IDX = new Uint8Array(16);
for (let a = 0; a < 16; a++) {
  S_INV_IDX[a] = SYM.findIndex((x) => cubieEq(x, SYM_INV[a]));
  for (let b = 0; b < 16; b++) SYM_MUL[a * 16 + b] = SYM.findIndex((x) => cubieEq(x, mul(SYM[a], SYM[b])));
}
const SYM_MOVE_M = new Uint8Array(16 * 18);
for (let s = 0; s < 16; s++) {
  for (let m = 0; m < 18; m++) {
    SYM_MOVE_M[s * 18 + m] = MOVES.findIndex((x) => cubieEq(x, mul(mul(SYM_INV[s], MOVES[m]), SYM[s])));
  }
}

const AXIS_S = [idCubie(), S_URF3, mul(S_URF3, S_URF3)];
const AXIS_SI = [idCubie(), inv(S_URF3), inv(AXIS_S[2])];
const ROT_MOVE: number[][] = [];
for (let k = 0; k < 3; k++) {
  const row = new Array(18);
  for (let m = 0; m < 18; m++) row[m] = MOVES.findIndex((x) => cubieEq(x, mul(mul(AXIS_S[k], MOVES[m]), AXIS_SI[k])));
  ROT_MOVE.push(row);
}

const BINOM: number[][] = Array.from({ length: 13 }, () => new Array(5).fill(0));
for (let n = 0; n <= 12; n++) {
  BINOM[n][0] = 1;
  for (let k = 1; k <= 4 && k <= n; k++) BINOM[n][k] = BINOM[n - 1][k - 1] + BINOM[n - 1][k];
}
const FACT = [1, 1, 2, 6, 24, 120, 720, 5040];

function getTwist(co: ArrayLike<number>): number { let r = 0; for (let i = 0; i < 7; i++) r = r * 3 + co[i]; return r; }
function setTwist(t: number): number[] {
  const co = new Array(8); let s = 0;
  for (let i = 6; i >= 0; i--) { const v = t % 3; co[i] = v; s += v; t = (t / 3) | 0; }
  co[7] = (3 - (s % 3)) % 3; return co;
}
function getFlip(eo: ArrayLike<number>): number { let r = 0; for (let i = 0; i < 11; i++) r = (r << 1) | eo[i]; return r; }
function setFlip(f: number): number[] {
  const eo = new Array(12); let s = 0;
  for (let i = 10; i >= 0; i--) { const v = f & 1; eo[i] = v; s ^= v; f >>= 1; }
  eo[11] = s; return eo;
}
function getSlice(ep: ArrayLike<number>): number {
  let s = 0, k = 1;
  for (let i = 0; i < 12; i++) if (ep[i] >= 8) s += BINOM[i][k++];
  return 494 - s;
}
function setSlice(idx: number): number[] {
  let s = 494 - idx; const ep = new Array(12).fill(0); let k = 4;
  for (let i = 11; i >= 0; i--) if (k > 0 && s >= BINOM[i][k]) { s -= BINOM[i][k--]; ep[i] = 8; }
  return ep;
}
function rankPerm(p: ArrayLike<number>, off: number, n: number): number {
  let r = 0;
  for (let i = 0; i < n; i++) {
    let c = 0; const v = p[off + i];
    for (let j = i + 1; j < n; j++) if (p[off + j] < v) c++;
    r += c * FACT[n - 1 - i];
  }
  return r;
}
function unrankPerm(r: number, n: number, baseVal: number): number[] {
  const elems: number[] = [];
  for (let i = 0; i < n; i++) elems.push(baseVal + i);
  const out = new Array(n);
  for (let i = 0; i < n; i++) {
    const f = FACT[n - 1 - i]; const q = (r / f) | 0; r %= f;
    out[i] = elems.splice(q, 1)[0];
  }
  return out;
}

const P2M = [0, 1, 2, 4, 7, 9, 10, 11, 13, 16];
const P2_FACE = P2M.map((m) => (m / 3) | 0);
const NON_P2 = [3, 5, 6, 8, 12, 14, 15, 17];

// Phase-1 coordinate transition tables
const MT = new Uint16Array(2187 * 18);
for (let t = 0; t < 2187; t++) {
  const co = setTwist(t);
  for (let m = 0; m < 18; m++) {
    const mv = MOVES[m]; let r = 0;
    for (let i = 0; i < 7; i++) r = r * 3 + ((co[mv.cp[i]] + mv.co[i]) % 3);
    MT[t * 18 + m] = r;
  }
}
const MF = new Uint16Array(2048 * 18);
for (let f = 0; f < 2048; f++) {
  const eo = setFlip(f);
  for (let m = 0; m < 18; m++) {
    const mv = MOVES[m]; let r = 0;
    for (let i = 0; i < 11; i++) r = (r << 1) | (eo[mv.ep[i]] ^ mv.eo[i]);
    MF[f * 18 + m] = r;
  }
}
const MS = new Uint16Array(495 * 18);
for (let s = 0; s < 495; s++) {
  const ep = setSlice(s);
  for (let m = 0; m < 18; m++) {
    const mv = MOVES[m]; let v = 0, k = 1;
    for (let i = 0; i < 12; i++) if (ep[mv.ep[i]] >= 8) v += BINOM[i][k++];
    MS[s * 18 + m] = 494 - v;
  }
}

// Phase-2 transition & pruning tables (CornerPerm x SlicePerm, EdgePerm x SlicePerm)
const MCP10 = new Uint16Array(40320 * 10);
const MEP10 = new Uint16Array(40320 * 10);
for (let idx = 0; idx < 40320; idx++) {
  const p = unrankPerm(idx, 8, 0);
  const tmpC = new Array(8), tmpE = new Array(8);
  for (let mi = 0; mi < 10; mi++) {
    const mv = MOVES[P2M[mi]];
    for (let i = 0; i < 8; i++) { tmpC[i] = p[mv.cp[i]]; tmpE[i] = p[mv.ep[i]]; }
    MCP10[idx * 10 + mi] = rankPerm(tmpC, 0, 8);
    MEP10[idx * 10 + mi] = rankPerm(tmpE, 0, 8);
  }
}
const MSP10 = new Uint8Array(24 * 10);
for (let idx = 0; idx < 24; idx++) {
  const p = unrankPerm(idx, 4, 8);
  const tmp = new Array(4);
  for (let mi = 0; mi < 10; mi++) {
    const mv = MOVES[P2M[mi]];
    for (let i = 0; i < 4; i++) tmp[i] = p[mv.ep[8 + i] - 8];
    MSP10[idx * 10 + mi] = rankPerm(tmp, 0, 4);
  }
}
function buildPrun2(m1: Uint16Array, n1: number, m2: Uint8Array, n2: number): Uint8Array {
  const total = n1 * n2;
  const dist = new Uint8Array(total).fill(255);
  const q = new Int32Array(total);
  dist[0] = 0;
  let head = 0, tail = 1;
  while (head < tail) {
    const cur = q[head++];
    const d = dist[cur] + 1;
    const a = (cur / n2) | 0, b = cur - a * n2;
    const aOff = a * 10, bOff = b * 10;
    for (let m = 0; m < 10; m++) {
      const nxt = m1[aOff + m] * n2 + m2[bOff + m];
      if (dist[nxt] === 255) { dist[nxt] = d; q[tail++] = nxt; }
    }
  }
  return dist;
}
const PCS = buildPrun2(MCP10, 40320, MSP10, 24);
const PES = buildPrun2(MEP10, 40320, MSP10, 24);

// 16-fold D4h symmetry reduction for exact Phase-1 pruning (70.4 MB nibble-packed)
const TW_CONJ = new Uint16Array(2187 * 16);
const TW_CONJ_S: Uint16Array[] = Array.from({ length: 16 }, () => new Uint16Array(2187));
for (let t = 0; t < 2187; t++) {
  const c = idCubie(); c.co = setTwist(t);
  for (let s = 0; s < 16; s++) {
    const v = getTwist(mul(mul(SYM_INV[s], c), SYM[s]).co);
    TW_CONJ[t * 16 + s] = v;
    TW_CONJ_S[s][t] = v;
  }
}
const FL_CONJ = new Uint16Array(2048 * 16);
for (let f = 0; f < 2048; f++) {
  const eo = setFlip(f);
  for (let s = 0; s < 16; s++) {
    const sep = SYM[s].ep; let r = 0;
    for (let i = 0; i < 11; i++) r = (r << 1) | eo[sep[i]];
    FL_CONJ[f * 16 + s] = r;
  }
}
const SL_CONJ = new Uint16Array(495 * 16);
const SL_EO_DELTA = new Uint16Array(495 * 16);
for (let sl = 0; sl < 495; sl++) {
  const c = idCubie(); c.ep = setSlice(sl);
  for (let s = 0; s < 16; s++) {
    const conj = mul(mul(SYM_INV[s], c), SYM[s]);
    SL_CONJ[sl * 16 + s] = getSlice(conj.ep);
    SL_EO_DELTA[sl * 16 + s] = getFlip(conj.eo);
  }
}

const FSL_TO_SYM = new Uint32Array(2048 * 495).fill(0xffffffff);
const SYM_TO_FSL: number[] = [];
const SYM_SELF: number[] = [];
for (let f = 0; f < 2048; f++) {
  for (let sl = 0; sl < 495; sl++) {
    const raw = f * 495 + sl;
    if (FSL_TO_SYM[raw] !== 0xffffffff) continue;
    const cls = SYM_TO_FSL.length;
    SYM_TO_FSL.push(raw);
    let mask = 0;
    const f16 = f * 16, sl16 = sl * 16;
    for (let s = 0; s < 16; s++) {
      const craw = (FL_CONJ[f16 + s] ^ SL_EO_DELTA[sl16 + s]) * 495 + SL_CONJ[sl16 + s];
      if (craw === raw) mask |= 1 << s;
      if (FSL_TO_SYM[craw] === 0xffffffff) FSL_TO_SYM[craw] = (cls << 4) | S_INV_IDX[s];
    }
    SYM_SELF.push(mask);
  }
}
const N_CLS = SYM_TO_FSL.length;
const SYM_MOVE = new Uint32Array(N_CLS * 18);
for (let cls = 0; cls < N_CLS; cls++) {
  const raw = SYM_TO_FSL[cls];
  const f = (raw / 495) | 0, sl = raw - f * 495;
  const fOff = f * 18, sOff = sl * 18, outOff = cls * 18;
  for (let m = 0; m < 18; m++) SYM_MOVE[outOff + m] = FSL_TO_SYM[MF[fOff + m] * 495 + MS[sOff + m]];
}

// 64 KB L1/L2-cache exact FlipUDSlice distance table
const CLS_DIST = new Uint8Array(N_CLS).fill(255);
{
  const cq = new Int32Array(N_CLS);
  CLS_DIST[0] = 0;
  let ch = 0, ct = 1;
  while (ch < ct) {
    const c = cq[ch++], nd = CLS_DIST[c] + 1, off = c * 18;
    for (let m = 0; m < 18; m++) {
      const nc = SYM_MOVE[off + m] >>> 4;
      if (CLS_DIST[nc] === 255) { CLS_DIST[nc] = nd; cq[ct++] = nc; }
    }
  }
}

const MTW_CONJ: Uint16Array[] = new Array(18 * 16);
for (let m = 0; m < 18; m++) {
  for (let s = 0; s < 16; s++) {
    const twc = TW_CONJ_S[s];
    const arr = new Uint16Array(2187);
    for (let t = 0; t < 2187; t++) arr[t] = twc[MT[t * 18 + m]];
    MTW_CONJ[m * 16 + s] = arr;
  }
}

// Build exact Phase-1 pruning table for d = 0..9 (unreached states = 10, exact for >=10)
const PRUN = new Uint8Array((N_CLS * 2187 + 1) >>> 1).fill(0xAA);
const getP = (idx: number): number => (PRUN[idx >>> 1] >>> ((idx & 1) << 2)) & 15;
const setP = (idx: number, val: number) => {
  const b = idx >>> 1;
  if (idx & 1) PRUN[b] = (PRUN[b] & 0x0F) | (val << 4);
  else PRUN[b] = (PRUN[b] & 0xF0) | val;
};
setP(0, 0);

{
  const q = new Int32Array(1_300_000);
  q[0] = 0;
  let head = 0, tail = 1, depth = 0, levelEnd = 1;
  while (depth < 7 && head < tail) {
    const cur = q[head++];
    const cls = (cur / 2187) | 0, tw = cur - cls * 2187;
    const smOff = cls * 18, nd = depth + 1;
    for (let m = 0; m < 18; m++) {
      const v = SYM_MOVE[smOff + m];
      const ncls = v >>> 4, ds = v & 15;
      const ntw = MTW_CONJ[m * 16 + ds][tw];
      const nxt = ncls * 2187 + ntw;
      if (getP(nxt) === 10) {
        setP(nxt, nd);
        if (nd < 7) q[tail++] = nxt;
        const mask = SYM_SELF[ncls];
        if (mask > 1) {
          const base = ncls * 2187, tOff = ntw * 16;
          for (let s = 1; s < 16; s++) if (mask & (1 << s)) {
            const sIdx = base + TW_CONJ[tOff + s];
            if (getP(sIdx) === 10) { setP(sIdx, nd); if (nd < 7) q[tail++] = sIdx; }
          }
        }
      }
    }
    if (head === levelEnd) { depth++; levelEnd = tail; }
  }
}
{
  const nBaseArr = new Int32Array(18), nMaskArr = new Int32Array(18);
  const twMapArr: Uint16Array[] = new Array(18);
  for (let depth = 7; depth <= 8; depth++) {
    const nd = depth + 1;
    for (let cls = 0; cls < N_CLS; cls++) {
      const base = cls * 2187, smOff = cls * 18;
      for (let m = 0; m < 18; m++) {
        const v = SYM_MOVE[smOff + m];
        const ncls = v >>> 4;
        nBaseArr[m] = ncls * 2187;
        nMaskArr[m] = SYM_SELF[ncls];
        twMapArr[m] = MTW_CONJ[m * 16 + (v & 15)];
      }
      for (let tw = 0; tw < 2187; tw++) {
        const curIdx = base + tw;
        if (((PRUN[curIdx >>> 1] >>> ((curIdx & 1) << 2)) & 15) !== depth) continue;
        for (let m = 0; m < 18; m++) {
          const nbase = nBaseArr[m], ntw = twMapArr[m][tw], nxt = nbase + ntw;
          const nb = nxt >>> 1, sh = (nxt & 1) << 2;
          if (((PRUN[nb] >>> sh) & 15) === 10) {
            PRUN[nb] = (PRUN[nb] & (0xF0 >>> sh)) | (nd << sh);
            const mask = nMaskArr[m];
            if (mask > 1) {
              const tOff = ntw * 16;
              for (let s = 1; s < 16; s++) if (mask & (1 << s)) {
                const sIdx = nbase + TW_CONJ[tOff + s];
                const sb = sIdx >>> 1, ssh = (sIdx & 1) << 2;
                if (((PRUN[sb] >>> ssh) & 15) === 10) PRUN[sb] = (PRUN[sb] & (0xF0 >>> ssh)) | (nd << ssh);
              }
            }
          }
        }
      }
    }
  }
}

const M_CP = MOVES.map((m) => Int8Array.from(m.cp));
const M_CO = MOVES.map((m) => Int8Array.from(m.co));
const M_EP = MOVES.map((m) => Int8Array.from(m.ep));
const M_EO = MOVES.map((m) => Int8Array.from(m.eo));
const ID_CUBIE = idCubie();

function fromFacelets(s: string): Cubie {
  const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 8; i++) {
    let o = 0; while (s[CF[i][o]] !== 'U' && s[CF[i][o]] !== 'D') o++;
    const key = s[CF[i][o]] + s[CF[i][(o + 1) % 3]] + s[CF[i][(o + 2) % 3]];
    cp[i] = CC.indexOf(key); co[i] = o;
  }
  for (let i = 0; i < 12; i++) {
    const a = s[EF[i][0]], b = s[EF[i][1]];
    const j = EC.indexOf(a + b);
    if (j >= 0) { ep[i] = j; eo[i] = 0; } else { ep[i] = EC.indexOf(b + a); eo[i] = 1; }
  }
  return { cp, co, ep, eo };
}

interface View { cp: Int8Array; co: Int8Array; ep: Int8Array; eo: Int8Array; axis: number; isInv: boolean; }
interface CubeJob { id: string; views: View[]; bestLen: number; bestMoves: number[]; solved: boolean; }

const s3CP = Array.from({ length: 7 }, () => new Int8Array(8));
const s3CO = Array.from({ length: 7 }, () => new Int8Array(8));
const s3EP = Array.from({ length: 7 }, () => new Int8Array(12));
const s3EO = Array.from({ length: 7 }, () => new Int8Array(12));
const s3Moves = new Int32Array(7);
const p1Moves = new Int32Array(20);
const p2Moves = new Int32Array(20);
const cpA = new Int8Array(8), cpB = new Int8Array(8);
const epA = new Int8Array(12), epB = new Int8Array(12);

let curJob!: CubeJob;
let curView!: View;
let curK = 0, curD1 = 0, minD1Cur = 0, maxD1Cur = 0, minHCur = 0, maxHCur = 15, curMaxD2 = 0;
let nodes = 0, budget = 0, p2Nodes = 0, aborted = false;
let globalNodes = 0;

function searchP2(cp: number, ep: number, sp: number, rem: number, lastFace: number, depth: number): boolean {
  if (rem === 0) return cp === 0 && ep === 0 && sp === 0;
  if (++p2Nodes > 15_000) return false;
  if (++nodes >= budget && curJob.bestMoves.length > 0) { aborted = true; return false; }
  const cpOff = cp * 10, epOff = ep * 10, spOff = sp * 10;
  for (let mi = 0; mi < 10; mi++) {
    const f = P2_FACE[mi];
    if (f === lastFace || f === lastFace - 3) continue;
    const ncp = MCP10[cpOff + mi];
    const nsp = MSP10[spOff + mi];
    if (PCS[ncp * 24 + nsp] >= rem) continue;
    const nep = MEP10[epOff + mi];
    if (PES[nep * 24 + nsp] >= rem) continue;
    p2Moves[depth] = P2M[mi];
    if (searchP2(ncp, nep, nsp, rem - 1, f, depth + 1)) return true;
    if (aborted) return false;
  }
  return false;
}

function recordSolution(d1: number, d2: number) {
  const rawLen = d1 + d2 + curK;
  const seq: number[] = [];
  const pushMove = (m: number) => {
    const f = (m / 3) | 0, p = (m % 3) + 1;
    if (seq.length > 0) {
      const prev = seq[seq.length - 1];
      if (((prev / 3) | 0) === f) {
        const np = ((prev % 3) + 1 + p) & 3;
        if (np === 0) seq.pop();
        else seq[seq.length - 1] = f * 3 + (np - 1);
        return;
      }
    }
    seq.push(m);
  };
  for (let i = 0; i < d1; i++) pushMove(p1Moves[i]);
  for (let i = 0; i < d2; i++) pushMove(p2Moves[i]);
  for (let i = 0; i < curK; i++) pushMove(s3Moves[curK - 1 - i]);
  const total = seq.length;
  if (total >= curJob.bestLen || rawLen === 0) return;
  if (curView.isInv) {
    seq.reverse();
    for (let i = 0; i < total; i++) { const m = seq[i]; seq[i] = m - (m % 3) + (2 - (m % 3)); }
  }
  const rot = ROT_MOVE[curView.axis];
  for (let i = 0; i < total; i++) seq[i] = rot[seq[i]];
  curJob.bestLen = total;
  curJob.bestMoves = seq;
  const lim = curJob.bestLen - 1 - curK - curD1;
  if (lim < curMaxD2) curMaxD2 = lim;
}

function checkPhase2(lastFace: number): boolean {
  if (curMaxD2 < 0) return true;
  const baseCP = s3CP[curK], baseEP = s3EP[curK];
  for (let i = 0; i < 8; i++) cpA[i] = baseCP[i];
  for (let i = 0; i < 12; i++) epA[i] = baseEP[i];
  for (let j = 0; j < curD1; j++) {
    const m = p1Moves[j];
    const mcp = M_CP[m], mep = M_EP[m];
    for (let i = 0; i < 8; i++) cpB[i] = cpA[mcp[i]];
    for (let i = 0; i < 12; i++) epB[i] = epA[mep[i]];
    for (let i = 0; i < 8; i++) cpA[i] = cpB[i];
    for (let i = 0; i < 12; i++) epA[i] = epB[i];
  }
  let cp = 0;
  for (let i = 0; i < 8; i++) {
    let c = 0; const v = cpA[i];
    for (let j = i + 1; j < 8; j++) if (cpA[j] < v) c++;
    cp += c * FACT[7 - i];
  }
  let sp = 0;
  for (let i = 0; i < 4; i++) {
    let c = 0; const v = epA[8 + i];
    for (let j = i + 1; j < 4; j++) if (epA[8 + j] < v) c++;
    sp += c * FACT[3 - i];
  }
  const h1 = PCS[cp * 24 + sp];
  if (h1 > curMaxD2) return false;
  let ep = 0;
  for (let i = 0; i < 8; i++) {
    let c = 0; const v = epA[i];
    for (let j = i + 1; j < 8; j++) if (epA[j] < v) c++;
    ep += c * FACT[7 - i];
  }
  const h2 = PES[ep * 24 + sp];
  const h = h1 > h2 ? h1 : h2;
  if (h > curMaxD2) return false;
  p2Nodes = 0;
  for (let d2 = h; d2 <= curMaxD2; d2++) {
    if (searchP2(cp, ep, sp, d2, lastFace, 0)) {
      recordSolution(curD1, d2);
      return curMaxD2 < 0;
    }
    if (aborted) return true;
  }
  return false;
}

function searchP1(c0: number, s0: number, t0: number, rem1: number, lastFace: number, depth: number): boolean {
  if (rem1 === 0) {
    if (c0 === 0 && t0 === 0) return checkPhase2(lastFace);
    return false;
  }
  if (++nodes >= budget && curJob.bestMoves.length > 0) { aborted = true; return true; }
  const c0o = c0 * 18, s0o = s0 * 18;
  if (rem1 === 1) {
    for (let li = 0; li < 8; li++) {
      const m = NON_P2[li];
      const face = (m / 3) | 0;
      if (face === lastFace || face === lastFace - 3) continue;
      const mp0 = SYM_MOVE_M[s0o + m];
      const v0 = SYM_MOVE[c0o + mp0];
      if ((v0 >>> 4) !== 0) continue;
      if (MTW_CONJ[mp0 * 16 + (v0 & 15)][t0] !== 0) continue;
      p1Moves[depth] = m;
      if (checkPhase2(face)) return true;
    }
    return false;
  }
  const r1 = rem1 - 1;
  for (let m = 0; m < 18; m++) {
    const face = (m / 3) | 0;
    if (face === lastFace || face === lastFace - 3) continue;
    const mp0 = SYM_MOVE_M[s0o + m];
    const v0 = SYM_MOVE[c0o + mp0];
    const nc0 = v0 >>> 4;
    if (CLS_DIST[nc0] > r1) continue;
    const ds0 = v0 & 15;
    const nt0 = MTW_CONJ[mp0 * 16 + ds0][t0];
    if (nc0 === 0 && nt0 === 0) continue;
    const idx0 = nc0 * 2187 + nt0;
    if (((PRUN[idx0 >>> 1] >>> ((idx0 & 1) << 2)) & 15) > r1) continue;
    p1Moves[depth] = m;
    if (searchP1(nc0, SYM_MUL[s0 * 16 + ds0], nt0, r1, face, depth + 1)) return true;
  }
  return false;
}

function runLeaf(cls: number, sym: number, ctw: number, h: number): boolean {
  if (h < minHCur || h > maxHCur) return false;
  const d1Hi = Math.min(maxD1Cur, curJob.bestLen - 1 - curK);
  const d1Lo = Math.max(h, minD1Cur);
  if (d1Lo > d1Hi) return false;
  for (let d1 = d1Lo; d1 <= d1Hi && d1 + curK < curJob.bestLen; d1++) {
    curD1 = d1;
    const S = d1 + curK;
    const d2Cap = curJob.bestMoves.length === 0 ? 18 : S <= 6 ? 12 : S <= 8 ? 11 : 10;
    curMaxD2 = Math.min(d2Cap, curJob.bestLen - 1 - S);
    if (curMaxD2 < 0) break;
    searchP1(cls, sym, ctw, d1, -1, 0);
    if (aborted) return true;
  }
  return false;
}

function enumS3(step: number, lastFace: number): boolean {
  if (curK === 0) {
    const co = s3CO[0], ep = s3EP[0], eo = s3EO[0];
    let f = 0; for (let i = 0; i < 11; i++) f = (f << 1) | eo[i];
    let slSum = 0, sk = 1; for (let i = 0; i < 12; i++) if (ep[i] >= 8) slSum += BINOM[i][sk++];
    let tw = 0; for (let i = 0; i < 7; i++) tw = tw * 3 + co[i];
    const v = FSL_TO_SYM[f * 495 + (494 - slSum)];
    const cls = v >>> 4, sym = v & 15, ctw = TW_CONJ[tw * 16 + sym];
    const idx = cls * 2187 + ctw;
    return runLeaf(cls, sym, ctw, (PRUN[idx >>> 1] >>> ((idx & 1) << 2)) & 15);
  }
  const pCP = s3CP[step], pCO = s3CO[step], pEP = s3EP[step], pEO = s3EO[step];
  if (step === curK - 1) {
    const d1Hi = Math.min(maxD1Cur, curJob.bestLen - 1 - curK);
    if (d1Hi < minD1Cur) return false;
    const hHi = Math.min(d1Hi, maxHCur);
    let baseF = 0;
    for (let i = 0; i < 11; i++) baseF = (baseF << 1) | pEO[i];
    const nCP = s3CP[curK], nEP = s3EP[curK];
    for (let li = 0; li < 8; li++) {
      const m = NON_P2[li];
      const face = (m / 3) | 0;
      if (face === lastFace || face === lastFace - 3) continue;
      const mco = M_CO[m], mep = M_EP[m];
      let f = baseF;
      if (face === 2 || face === 5) {
        const meo = M_EO[m]; f = 0;
        for (let i = 0; i < 11; i++) f = (f << 1) | (meo[pEP[i]] ^ pEO[i]);
      }
      let slSum = 0, sk = 1;
      for (let i = 0; i < 12; i++) if (mep[pEP[i]] >= 8) slSum += BINOM[i][sk++];
      const v = FSL_TO_SYM[f * 495 + (494 - slSum)];
      const cls = v >>> 4;
      if (CLS_DIST[cls] > hHi) continue;
      let tw = 0;
      for (let i = 0; i < 7; i++) { const o = mco[pCP[i]] + pCO[i]; tw = tw * 3 + (o >= 3 ? o - 3 : o); }
      const sym = v & 15, ctw = TW_CONJ[tw * 16 + sym];
      const idx = cls * 2187 + ctw;
      const h = (PRUN[idx >>> 1] >>> ((idx & 1) << 2)) & 15;
      if (h > hHi || h < minHCur) continue;
      const mcp = M_CP[m];
      for (let i = 0; i < 8; i++) nCP[i] = mcp[pCP[i]];
      for (let i = 0; i < 12; i++) nEP[i] = mep[pEP[i]];
      s3Moves[step] = m;
      if (runLeaf(cls, sym, ctw, h)) return true;
    }
    return false;
  }
  const nCP = s3CP[step + 1], nCO = s3CO[step + 1], nEP = s3EP[step + 1], nEO = s3EO[step + 1];
  for (let m = 0; m < 18; m++) {
    const face = (m / 3) | 0;
    if (face === lastFace || face === lastFace - 3) continue;
    const mcp = M_CP[m], mco = M_CO[m], mep = M_EP[m], meo = M_EO[m];
    for (let i = 0; i < 8; i++) {
      const k = pCP[i]; nCP[i] = mcp[k];
      const o = mco[k] + pCO[i]; nCO[i] = o >= 3 ? o - 3 : o;
    }
    for (let i = 0; i < 12; i++) {
      const k = pEP[i]; nEP[i] = mep[k]; nEO[i] = meo[k] ^ pEO[i];
    }
    s3Moves[step] = m;
    if (enumS3(step + 1, face)) return true;
  }
  return false;
}

const GLOBAL_CAP = 21_500_000;

function runTier(
  job: CubeJob, k: number, d1Lo: number, d1Hi: number,
  minH: number, maxH: number, perViewBud: number, capGlobal: boolean,
) {
  if (job.solved || k + d1Lo >= job.bestLen) return;
  curJob = job; curK = k; minD1Cur = d1Lo; maxD1Cur = d1Hi; minHCur = minH; maxHCur = maxH;
  const nV = (k === d1Lo && k === d1Hi) ? 3 : 6;
  for (let vi = 0; vi < nV; vi++) {
    if (k + d1Lo >= job.bestLen) break;
    if (capGlobal && globalNodes >= GLOBAL_CAP) break;
    curView = job.views[nV === 3 ? vi * 2 : vi];
    s3CP[0].set(curView.cp); s3CO[0].set(curView.co);
    s3EP[0].set(curView.ep); s3EO[0].set(curView.eo);
    nodes = 0;
    budget = capGlobal ? Math.min(perViewBud, GLOBAL_CAP - globalNodes) : perViewBud;
    aborted = false;
    enumS3(0, -1);
    globalNodes += nodes;
  }
}

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const ids = readdirSync(I).sort();
const jobs: CubeJob[] = ids.map((id) => {
  const rootCube = fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  const solved = cubieEq(rootCube, ID_CUBIE);
  const views: View[] = [];
  if (!solved) {
    for (let axis = 0; axis < 3; axis++) {
      const base = mul(mul(AXIS_SI[axis], rootCube), AXIS_S[axis]);
      for (let invFlag = 0; invFlag < 2; invFlag++) {
        const vc = invFlag ? inv(base) : base;
        views.push({
          cp: Int8Array.from(vc.cp), co: Int8Array.from(vc.co),
          ep: Int8Array.from(vc.ep), eo: Int8Array.from(vc.eo),
          axis, isInv: invFlag === 1,
        });
      }
    }
  }
  return { id, views, bestLen: solved ? 0 : 22, bestMoves: [], solved };
});

// Pass 1: Fast exhaustive S <= 12 (k = 0..4) across all cubes
const pass1: [number, number, number, number][] = [
  [0, 0, 11, 150_000],
  [1, 1, 10, 150_000],
  [2, 2, 10, 150_000],
  [3, 3, 9,  150_000],
  [4, 4, 8,  150_000],
];
for (const job of jobs) {
  for (const [k, lo, hi, bud] of pass1) runTier(job, k, lo, hi, 0, 15, bud, false);
  if (!job.solved && job.bestMoves.length === 0) {
    job.bestLen = 30;
    runTier(job, 0, 0, 12, 0, 15, 500_000, false);
  }
}

// Wave-prioritized deterministic global node scheduler
// Format: [wave, k, d1Lo, d1Hi, minH, maxH, perViewBud, minBestLen, maxBestLen]
const deepTiers: [number, number, number, number, number, number, number, number, number][] = [
  [0, 1, 11, 11, 10, 10, 180_000, 17, 99],
  [0, 5, 5,  7,  0,  7,  180_000, 17, 99],
  [0, 0, 12, 12, 10, 10, 200_000, 17, 99],
  [1, 4, 9,  9,  9,  9,  350_000, 18, 99],
  [1, 5, 8,  8,  8,  8,  450_000, 18, 99],
  [1, 3, 10, 10, 10, 10, 300_000, 18, 99],
  [1, 2, 11, 11, 10, 10, 250_000, 18, 99],
  [1, 1, 12, 12, 10, 10, 220_000, 18, 99],
  [2, 5, 9,  9,  9,  9,  450_000, 18, 99],
  [2, 4, 10, 10, 10, 10, 450_000, 18, 99],
  [3, 4, 9,  9,  9,  9,  350_000, 17, 17],
  [3, 5, 8,  8,  8,  8,  450_000, 17, 17],
  [3, 3, 10, 10, 10, 10, 300_000, 17, 17],
  [3, 2, 11, 11, 10, 10, 250_000, 17, 17],
  [3, 3, 11, 11, 10, 10, 450_000, 18, 99],
  [3, 2, 12, 12, 10, 10, 350_000, 18, 99],
  [4, 5, 8,  8,  7,  7,  400_000, 18, 99],
  [4, 4, 9,  9,  8,  8,  400_000, 18, 99],
  [4, 3, 10, 10, 9,  9,  400_000, 18, 99],
  [4, 5, 9,  9,  9,  9,  450_000, 17, 17],
  [4, 4, 10, 10, 10, 10, 450_000, 17, 17],
];

const nextTier = new Int32Array(jobs.length);
while (globalNodes < GLOBAL_CAP) {
  let pick = -1, pickWave = 99;
  for (let i = 0; i < jobs.length; i++) {
    const j = jobs[i];
    if (j.solved) continue;
    while (
      nextTier[i] < deepTiers.length &&
      (j.bestLen < deepTiers[nextTier[i]][7] || j.bestLen > deepTiers[nextTier[i]][8])
    ) nextTier[i]++;
    if (nextTier[i] >= deepTiers.length) continue;
    const w = deepTiers[nextTier[i]][0];
    if (
      pick === -1 ||
      w < pickWave ||
      (w === pickWave && (j.bestLen > jobs[pick].bestLen || (j.bestLen === jobs[pick].bestLen && nextTier[i] < nextTier[pick])))
    ) {
      pick = i;
      pickWave = w;
    }
  }
  if (pick === -1) break;
  const tIdx = nextTier[pick]++;
  const [, k, lo, hi, minH, maxH, baseBud] = deepTiers[tIdx];
  const bud = jobs[pick].bestLen >= 19 ? Math.round(baseBud * 1.5) : baseBud;
  runTier(jobs[pick], k, lo, hi, minH, maxH, bud, true);
}

const moveName = (m: number) => FACES[(m / 3) | 0] + ['', '2', "'"][m % 3];
for (const job of jobs) {
  mkdirSync(join(O, job.id), { recursive: true });
  writeFileSync(join(O, job.id, 'solution.txt'), job.bestMoves.map(moveName).join(' ') + '\n');
}
