/**
 * Exact fraction arithmetic to avoid floating point imprecision.
 * A Fraction is represented as numerator/denominator, always reduced.
 */

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    [a, b] = [b, a % b];
  }
  return a;
}

export class Frac {
  readonly n: number; // numerator
  readonly d: number; // denominator (always > 0)

  constructor(numerator: number, denominator: number = 1) {
    if (denominator === 0) throw new Error('Division by zero');
    // Normalize: denominator always positive
    if (denominator < 0) {
      numerator = -numerator;
      denominator = -denominator;
    }
    const g = gcd(Math.abs(numerator), denominator);
    this.n = numerator / g;
    this.d = denominator / g;
  }

  static from(value: number): Frac {
    if (Number.isInteger(value)) return new Frac(value, 1);
    // Convert decimal to fraction
    // Find the best rational approximation
    return decimalToFraction(value);
  }

  static zero = new Frac(0, 1);
  static one = new Frac(1, 1);

  isZero(): boolean {
    return this.n === 0;
  }

  isOne(): boolean {
    return this.n === 1 && this.d === 1;
  }

  isInteger(): boolean {
    return this.d === 1;
  }

  isNegative(): boolean {
    return this.n < 0;
  }

  toNumber(): number {
    return this.n / this.d;
  }

  neg(): Frac {
    return new Frac(-this.n, this.d);
  }

  abs(): Frac {
    return new Frac(Math.abs(this.n), this.d);
  }

  add(other: Frac): Frac {
    return new Frac(this.n * other.d + other.n * this.d, this.d * other.d);
  }

  sub(other: Frac): Frac {
    return new Frac(this.n * other.d - other.n * this.d, this.d * other.d);
  }

  mul(other: Frac): Frac {
    return new Frac(this.n * other.n, this.d * other.d);
  }

  div(other: Frac): Frac {
    if (other.n === 0) throw new Error('Division by zero');
    return new Frac(this.n * other.d, this.d * other.n);
  }

  equals(other: Frac): boolean {
    return this.n === other.n && this.d === other.d;
  }

  /** Display as string: "3", "-1/2", "7/3" */
  toString(): string {
    if (this.d === 1) return this.n.toString();
    return `${this.n}/${this.d}`;
  }

  /** Absolute numerator for display */
  absN(): number {
    return Math.abs(this.n);
  }
}

/**
 * Convert a decimal to a fraction using continued fraction expansion.
 * Handles common cases like 0.333... → 1/3, 0.1666... → 1/6, etc.
 */
function decimalToFraction(value: number): Frac {
  if (value === 0) return Frac.zero;

  const sign = value < 0 ? -1 : 1;
  const absVal = Math.abs(value);

  // Check if it's very close to an integer
  const rounded = Math.round(absVal);
  if (Math.abs(absVal - rounded) < 1e-10) {
    return new Frac(sign * rounded, 1);
  }

  // Continued fraction expansion with max denominator
  const maxDenom = 10000;
  let bestN = 1;
  let bestD = 1;
  let bestErr = Math.abs(absVal - 1);

  // Stern-Brocot tree / mediant search
  let lN = 0, lD = 1; // left = 0/1
  let rN = 1, rD = 0; // right = 1/0 = ∞

  for (let iter = 0; iter < 100; iter++) {
    const mN = lN + rN;
    const mD = lD + rD;
    if (mD > maxDenom) break;

    const mediant = mN / mD;
    const err = Math.abs(absVal - mediant);

    if (err < bestErr) {
      bestErr = err;
      bestN = mN;
      bestD = mD;
    }

    if (bestErr < 1e-10) break;

    if (mediant < absVal) {
      lN = mN;
      lD = mD;
    } else {
      rN = mN;
      rD = mD;
    }
  }

  return new Frac(sign * bestN, bestD);
}

// Type alias for fraction matrix
export type FracMatrix = Frac[][];

export function createFracMatrix(rows: number, cols: number, fill: Frac = Frac.zero): FracMatrix {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => fill)
  );
}

export function createFracIdentity(n: number): FracMatrix {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? Frac.one : Frac.zero))
  );
}

export function cloneFracMatrix(m: FracMatrix): FracMatrix {
  return m.map(row => row.map(f => new Frac(f.n, f.d)));
}

/** Convert number[][] to FracMatrix */
export function toFracMatrix(m: number[][]): FracMatrix {
  return m.map(row => row.map(v => Frac.from(v)));
}

/** Convert FracMatrix to number[][] */
export function fromFracMatrix(m: FracMatrix): number[][] {
  return m.map(row => row.map(f => f.toNumber()));
}
