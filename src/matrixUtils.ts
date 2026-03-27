import { Frac, type FracMatrix, toFracMatrix, cloneFracMatrix, createFracIdentity } from './fraction';

export type Matrix = number[][];

export function createMatrix(rows: number, cols: number, fill = 0): Matrix {
  return Array.from({ length: rows }, () => Array(cols).fill(fill));
}

export function createIdentity(n: number): Matrix {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  );
}

export function cloneMatrix(m: Matrix): Matrix {
  return m.map(row => [...row]);
}

export function transpose(m: Matrix): Matrix {
  const rows = m.length;
  const cols = m[0].length;
  const result = createMatrix(cols, rows);
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      result[j][i] = m[i][j];
    }
  }
  return result;
}

export function addMatrices(a: Matrix, b: Matrix): Matrix {
  return a.map((row, i) => row.map((val, j) => val + b[i][j]));
}

export function subtractMatrices(a: Matrix, b: Matrix): Matrix {
  return a.map((row, i) => row.map((val, j) => val - b[i][j]));
}

export function scalarMultiply(m: Matrix, s: number): Matrix {
  return m.map(row => row.map(val => val * s));
}

export function multiplyMatrices(a: Matrix, b: Matrix): Matrix {
  const rowsA = a.length;
  const colsA = a[0].length;
  const colsB = b[0].length;
  const result = createMatrix(rowsA, colsB);
  for (let i = 0; i < rowsA; i++) {
    for (let j = 0; j < colsB; j++) {
      let sum = 0;
      for (let k = 0; k < colsA; k++) {
        sum += a[i][k] * b[k][j];
      }
      result[i][j] = Math.round(sum * 1e10) / 1e10;
    }
  }
  return result;
}

// ── Fraction-based step types with full matrix snapshots ──

/**
 * A FracValue can represent an integer, a fraction, or a decimal.
 * It stores the string representation for display purposes.
 */
export interface FracValue {
  display: string;    // e.g. "1/3", "-2", "0"
  num: number;        // numerator (or integer)
  den: number;        // denominator (1 if integer)
  isNegative: boolean;
}

/** A matrix of fraction display values */
export type DisplayMatrix = FracValue[][];

export interface VisualStep {
  description: string;
  // For single matrix operations (determinant, rank)
  matrix?: DisplayMatrix;
  // For augmented [A|I] or [A|b]
  leftMatrix?: DisplayMatrix;
  rightMatrix?: DisplayMatrix;
  // Highlight changed rows
  highlightRows?: number[];
  // Final scalar result
  value?: FracValue;
}

/** Convert a Frac to a FracValue for display */
function toDisplay(f: Frac): FracValue {
  return {
    display: f.toString(),
    num: f.absN(),
    den: f.d,
    isNegative: f.n < 0,
  };
}

/** Convert a FracMatrix to a DisplayMatrix */
function toDisplayMatrix(fm: FracMatrix): DisplayMatrix {
  return fm.map(row => row.map(toDisplay));
}

/** Format a Frac as a string for descriptions */
function fmtFrac(f: Frac): string {
  return f.toString();
}

// ── Determinant ──

export function determinantWithSteps(m: Matrix): { value: number; steps: VisualStep[] } {
  const n = m.length;
  const steps: VisualStep[] = [];
  const fm = toFracMatrix(m);

  if (n === 1) {
    const val = fm[0][0];
    steps.push({
      description: `Determinante de una matriz 1×1 = ${fmtFrac(val)}`,
      matrix: toDisplayMatrix(fm),
      value: toDisplay(val)
    });
    return { value: val.toNumber(), steps };
  }

  if (n === 2) {
    const det = fm[0][0].mul(fm[1][1]).sub(fm[0][1].mul(fm[1][0]));
    steps.push({
      description: `det = (${fmtFrac(fm[0][0])})(${fmtFrac(fm[1][1])}) − (${fmtFrac(fm[0][1])})(${fmtFrac(fm[1][0])}) = ${fmtFrac(det)}`,
      matrix: toDisplayMatrix(fm),
      value: toDisplay(det)
    });
    return { value: det.toNumber(), steps };
  }

  const mat = cloneFracMatrix(fm);
  let det = Frac.one;
  steps.push({ description: 'Matriz original:', matrix: toDisplayMatrix(mat) });

  for (let col = 0; col < n; col++) {
    let pivotRow = -1;
    for (let row = col; row < n; row++) {
      if (!mat[row][col].isZero()) {
        pivotRow = row;
        break;
      }
    }

    if (pivotRow === -1) {
      steps.push({
        description: 'Se encontró una columna de ceros → Determinante = 0',
        matrix: toDisplayMatrix(mat)
      });
      return { value: 0, steps };
    }

    if (pivotRow !== col) {
      [mat[col], mat[pivotRow]] = [mat[pivotRow], mat[col]];
      det = det.neg();
      steps.push({
        description: `F${col + 1} ↔ F${pivotRow + 1} (intercambiar filas, signo cambia)`,
        matrix: toDisplayMatrix(mat),
        highlightRows: [col, pivotRow]
      });
    }

    det = det.mul(mat[col][col]);

    for (let row = col + 1; row < n; row++) {
      if (!mat[row][col].isZero()) {
        const factor = mat[row][col].div(mat[col][col]);
        for (let k = col; k < n; k++) {
          mat[row][k] = mat[row][k].sub(factor.mul(mat[col][k]));
        }
        steps.push({
          description: `F${row + 1} → F${row + 1} − (${fmtFrac(factor)})·F${col + 1}`,
          matrix: toDisplayMatrix(mat),
          highlightRows: [row]
        });
      }
    }
  }

  steps.push({
    description: `Determinante = producto de la diagonal = ${fmtFrac(det)}`,
    matrix: toDisplayMatrix(mat),
    value: toDisplay(det)
  });

  return { value: det.toNumber(), steps };
}

export function determinant(m: Matrix): number {
  return determinantWithSteps(m).value;
}

// ── Inverse with augmented [A | I] visual steps ──

export function inverseWithSteps(m: Matrix): { result: Matrix | null; steps: VisualStep[] } {
  const n = m.length;
  const steps: VisualStep[] = [];
  const det = determinant(m);

  if (Math.abs(det) < 1e-12) {
    steps.push({
      description: `Determinante = 0. La matriz no es invertible.`,
      matrix: toDisplayMatrix(toFracMatrix(m))
    });
    return { result: null, steps };
  }

  const detFrac = Frac.from(det);
  steps.push({ description: `Determinante = ${fmtFrac(detFrac)} ≠ 0 → la matriz es invertible.` });

  // Create augmented [A | I] as fractions
  const fm = toFracMatrix(m);
  const idm = createFracIdentity(n);
  const aug: FracMatrix = fm.map((row, i) => [...row, ...idm[i]]);

  const getLeft = (a: FracMatrix) => a.map(row => row.slice(0, n));
  const getRight = (a: FracMatrix) => a.map(row => row.slice(n));

  steps.push({
    description: 'Formar la matriz aumentada [ A | I ]:',
    leftMatrix: toDisplayMatrix(getLeft(aug)),
    rightMatrix: toDisplayMatrix(getRight(aug))
  });

  for (let col = 0; col < n; col++) {
    // Find pivot: first non-zero in column
    let pivotRow = -1;
    let maxAbsNum = 0;
    for (let row = col; row < n; row++) {
      const absVal = Math.abs(aug[row][col].toNumber());
      if (absVal > maxAbsNum) {
        maxAbsNum = absVal;
        pivotRow = row;
      }
    }

    if (pivotRow !== col && pivotRow !== -1) {
      [aug[col], aug[pivotRow]] = [aug[pivotRow], aug[col]];
      steps.push({
        description: `F${col + 1} ↔ F${pivotRow + 1}`,
        leftMatrix: toDisplayMatrix(getLeft(aug)),
        rightMatrix: toDisplayMatrix(getRight(aug)),
        highlightRows: [col]
      });
    }

    const pivot = aug[col][col];
    if (pivot.isZero()) continue;

    if (!pivot.isOne()) {
      for (let j = 0; j < 2 * n; j++) {
        aug[col][j] = aug[col][j].div(pivot);
      }
      steps.push({
        description: `F${col + 1} → F${col + 1} ÷ ${fmtFrac(pivot)}`,
        leftMatrix: toDisplayMatrix(getLeft(aug)),
        rightMatrix: toDisplayMatrix(getRight(aug)),
        highlightRows: [col]
      });
    }

    for (let row = 0; row < n; row++) {
      if (row !== col && !aug[row][col].isZero()) {
        const factor = aug[row][col];
        for (let j = 0; j < 2 * n; j++) {
          aug[row][j] = aug[row][j].sub(factor.mul(aug[col][j]));
        }
        steps.push({
          description: `F${row + 1} → F${row + 1} − (${fmtFrac(factor)})·F${col + 1}`,
          leftMatrix: toDisplayMatrix(getLeft(aug)),
          rightMatrix: toDisplayMatrix(getRight(aug)),
          highlightRows: [row]
        });
      }
    }
  }

  const resultFrac = getRight(aug);
  const result = resultFrac.map(row => row.map(f => f.toNumber()));

  steps.push({
    description: 'Resultado: [ I | A⁻¹ ]',
    leftMatrix: toDisplayMatrix(getLeft(aug)),
    rightMatrix: toDisplayMatrix(resultFrac)
  });

  return { result, steps };
}

// ── Rank ──

export function matrixRankWithSteps(m: Matrix): { rank: number; steps: VisualStep[] } {
  const fm = toFracMatrix(m);
  const rows = fm.length;
  const cols = fm[0].length;
  const steps: VisualStep[] = [];
  let rank = 0;

  steps.push({ description: 'Matriz original:', matrix: toDisplayMatrix(fm) });

  for (let col = 0; col < cols && rank < rows; col++) {
    let pivotRow = -1;
    let maxVal = 0;
    for (let row = rank; row < rows; row++) {
      const absVal = Math.abs(fm[row][col].toNumber());
      if (absVal > maxVal) {
        maxVal = absVal;
        pivotRow = row;
      }
    }

    if (maxVal < 1e-12) continue;

    if (pivotRow !== rank) {
      [fm[rank], fm[pivotRow]] = [fm[pivotRow], fm[rank]];
      steps.push({
        description: `F${rank + 1} ↔ F${pivotRow + 1}`,
        matrix: toDisplayMatrix(fm),
        highlightRows: [rank]
      });
    }

    for (let row = rank + 1; row < rows; row++) {
      if (!fm[row][col].isZero()) {
        const factor = fm[row][col].div(fm[rank][col]);
        for (let k = col; k < cols; k++) {
          fm[row][k] = fm[row][k].sub(factor.mul(fm[rank][k]));
        }
      }
    }

    rank++;
    steps.push({
      description: `Pivote en columna ${col + 1}. Rango parcial: ${rank}`,
      matrix: toDisplayMatrix(fm),
      highlightRows: [rank - 1]
    });
  }

  steps.push({
    description: `Rango final = ${rank}`,
    matrix: toDisplayMatrix(fm),
    value: { display: rank.toString(), num: rank, den: 1, isNegative: false }
  });
  return { rank, steps };
}

export function matrixRank(m: Matrix): { rank: number; steps: VisualStep[] } {
  return matrixRankWithSteps(m);
}

// ── Power ──

export function matrixPower(m: Matrix, p: number): Matrix {
  if (p === 0) return createIdentity(m.length);
  if (p === 1) return cloneMatrix(m);

  let result = createIdentity(m.length);
  let base = cloneMatrix(m);
  let exp = p;

  while (exp > 0) {
    if (exp % 2 === 1) {
      result = multiplyMatrices(result, base);
    }
    base = multiplyMatrices(base, base);
    exp = Math.floor(exp / 2);
  }

  return result;
}

// ── Gauss-Jordan with visual steps (fraction-based) ──

export function gaussJordanWithSteps(augmented: Matrix): { result: Matrix; steps: VisualStep[]; resultFrac: FracMatrix } {
  const fm = toFracMatrix(augmented);
  const rows = fm.length;
  const cols = fm[0].length;
  const n = cols - 1;
  const steps: VisualStep[] = [];

  const getLeft = (a: FracMatrix) => a.map(row => row.slice(0, n));
  const getRight = (a: FracMatrix) => a.map(row => row.slice(n));

  steps.push({
    description: 'Matriz aumentada [ A | b ]:',
    leftMatrix: toDisplayMatrix(getLeft(fm)),
    rightMatrix: toDisplayMatrix(getRight(fm))
  });

  let pivotRow = 0;
  for (let col = 0; col < n && pivotRow < rows; col++) {
    // Find best pivot
    let maxRow = pivotRow;
    let maxVal = Math.abs(fm[pivotRow][col].toNumber());
    for (let row = pivotRow + 1; row < rows; row++) {
      const v = Math.abs(fm[row][col].toNumber());
      if (v > maxVal) {
        maxVal = v;
        maxRow = row;
      }
    }

    if (maxVal < 1e-12) continue;

    if (maxRow !== pivotRow) {
      [fm[pivotRow], fm[maxRow]] = [fm[maxRow], fm[pivotRow]];
      steps.push({
        description: `F${pivotRow + 1} ↔ F${maxRow + 1}`,
        leftMatrix: toDisplayMatrix(getLeft(fm)),
        rightMatrix: toDisplayMatrix(getRight(fm)),
        highlightRows: [pivotRow]
      });
    }

    const pivot = fm[pivotRow][col];
    if (!pivot.isOne()) {
      for (let j = 0; j < cols; j++) {
        fm[pivotRow][j] = fm[pivotRow][j].div(pivot);
      }
      steps.push({
        description: `F${pivotRow + 1} → F${pivotRow + 1} ÷ ${fmtFrac(pivot)}`,
        leftMatrix: toDisplayMatrix(getLeft(fm)),
        rightMatrix: toDisplayMatrix(getRight(fm)),
        highlightRows: [pivotRow]
      });
    }

    for (let row = 0; row < rows; row++) {
      if (row !== pivotRow && !fm[row][col].isZero()) {
        const factor = fm[row][col];
        for (let j = 0; j < cols; j++) {
          fm[row][j] = fm[row][j].sub(factor.mul(fm[pivotRow][j]));
        }
        steps.push({
          description: `F${row + 1} → F${row + 1} − (${fmtFrac(factor)})·F${pivotRow + 1}`,
          leftMatrix: toDisplayMatrix(getLeft(fm)),
          rightMatrix: toDisplayMatrix(getRight(fm)),
          highlightRows: [row]
        });
      }
    }

    pivotRow++;
  }

  steps.push({
    description: 'Resultado: forma escalonada reducida',
    leftMatrix: toDisplayMatrix(getLeft(fm)),
    rightMatrix: toDisplayMatrix(getRight(fm))
  });

  const result = fm.map(row => row.map(f => f.toNumber()));
  return { result, steps, resultFrac: fm };
}

export function gaussJordan(augmented: Matrix): { result: Matrix; steps: VisualStep[]; resultFrac: FracMatrix } {
  return gaussJordanWithSteps(augmented);
}

// ── Cramer ──

export function cramer(coefficients: Matrix, constants: number[]): { solutions: number[] | null; solutionFracs: Frac[] | null; steps: VisualStep[] } {
  const n = coefficients.length;
  const steps: VisualStep[] = [];
  const fm = toFracMatrix(coefficients);
  const fc = constants.map(c => Frac.from(c));

  // Compute determinant using fractions
  const detResult = determinantFrac(fm);
  const detA = detResult.value;

  steps.push({
    description: `Determinante de A = ${fmtFrac(detA)}`,
    matrix: toDisplayMatrix(fm),
    value: toDisplay(detA)
  });

  if (detA.isZero()) {
    steps.push({ description: 'El determinante es 0. El sistema no tiene solución única.' });
    return { solutions: null, solutionFracs: null, steps };
  }

  const solutions: number[] = [];
  const solutionFracs: Frac[] = [];

  for (let i = 0; i < n; i++) {
    const modified = cloneFracMatrix(fm);
    for (let row = 0; row < n; row++) {
      modified[row][i] = fc[row];
    }
    const detIResult = determinantFrac(modified);
    const detI = detIResult.value;
    const xi = detI.div(detA);
    solutions.push(xi.toNumber());
    solutionFracs.push(xi);
    steps.push({
      description: `D${i + 1} = ${fmtFrac(detI)} → x${i + 1} = D${i + 1}/D = ${fmtFrac(detI)}/${fmtFrac(detA)} = ${fmtFrac(xi)}`,
      matrix: toDisplayMatrix(modified),
      value: toDisplay(xi)
    });
  }

  return { solutions, solutionFracs, steps };
}

/** Internal fraction-based determinant (no steps) */
function determinantFrac(fm: FracMatrix): { value: Frac } {
  const n = fm.length;

  if (n === 1) return { value: fm[0][0] };

  if (n === 2) {
    const det = fm[0][0].mul(fm[1][1]).sub(fm[0][1].mul(fm[1][0]));
    return { value: det };
  }

  const mat = cloneFracMatrix(fm);
  let det = Frac.one;

  for (let col = 0; col < n; col++) {
    let pivotRow = -1;
    for (let row = col; row < n; row++) {
      if (!mat[row][col].isZero()) {
        pivotRow = row;
        break;
      }
    }

    if (pivotRow === -1) return { value: Frac.zero };

    if (pivotRow !== col) {
      [mat[col], mat[pivotRow]] = [mat[pivotRow], mat[col]];
      det = det.neg();
    }

    det = det.mul(mat[col][col]);

    for (let row = col + 1; row < n; row++) {
      if (!mat[row][col].isZero()) {
        const factor = mat[row][col].div(mat[col][col]);
        for (let k = col; k < n; k++) {
          mat[row][k] = mat[row][k].sub(factor.mul(mat[col][k]));
        }
      }
    }
  }

  return { value: det };
}

// ── Multiply with fractions for exact display ──

export function multiplyMatricesFrac(a: Matrix, b: Matrix): { result: Matrix; resultFrac: FracMatrix } {
  const fa = toFracMatrix(a);
  const fb = toFracMatrix(b);
  const rowsA = fa.length;
  const colsA = fa[0].length;
  const colsB = fb[0].length;

  const resultFrac: FracMatrix = Array.from({ length: rowsA }, () =>
    Array.from({ length: colsB }, () => Frac.zero)
  );

  for (let i = 0; i < rowsA; i++) {
    for (let j = 0; j < colsB; j++) {
      let sum = Frac.zero;
      for (let k = 0; k < colsA; k++) {
        sum = sum.add(fa[i][k].mul(fb[k][j]));
      }
      resultFrac[i][j] = sum;
    }
  }

  const result = resultFrac.map(row => row.map(f => f.toNumber()));
  return { result, resultFrac };
}

// ── Inverse with fractions for result display ──

export function inverseWithFracs(m: Matrix): { result: Matrix | null; resultFrac: FracMatrix | null; steps: VisualStep[] } {
  const { result, steps } = inverseWithSteps(m);
  if (!result) return { result: null, resultFrac: null, steps };
  // Re-extract fracs from last step
  const n = m.length;
  const fm = toFracMatrix(m);
  const idm = createFracIdentity(n);
  const aug: FracMatrix = fm.map((row, i) => [...row, ...idm[i]]);

  // Redo the elimination to get exact fractions
  for (let col = 0; col < n; col++) {
    let pivotRow = -1;
    let maxVal = 0;
    for (let row = col; row < n; row++) {
      const absVal = Math.abs(aug[row][col].toNumber());
      if (absVal > maxVal) {
        maxVal = absVal;
        pivotRow = row;
      }
    }
    if (pivotRow !== col && pivotRow !== -1) {
      [aug[col], aug[pivotRow]] = [aug[pivotRow], aug[col]];
    }
    const pivot = aug[col][col];
    if (pivot.isZero()) continue;
    for (let j = 0; j < 2 * n; j++) {
      aug[col][j] = aug[col][j].div(pivot);
    }
    for (let row = 0; row < n; row++) {
      if (row !== col && !aug[row][col].isZero()) {
        const factor = aug[row][col];
        for (let j = 0; j < 2 * n; j++) {
          aug[row][j] = aug[row][j].sub(factor.mul(aug[col][j]));
        }
      }
    }
  }

  const resultFrac = aug.map(row => row.slice(n));
  return { result, resultFrac, steps };
}

// ── Legacy fmt for backward compatibility (numbers) ──

export function fmt(n: number): string {
  const f = Frac.from(n);
  return f.toString();
}

export function formatMatrix(m: Matrix): string {
  return m.map(row => row.map(v => fmt(v)).join('\t')).join('\n');
}
