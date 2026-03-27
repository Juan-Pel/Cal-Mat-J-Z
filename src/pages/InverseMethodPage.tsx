import React, { useState } from 'react';
import { MatrixInput } from '../components/MatrixInput';
import { MatrixDisplay, VisualStepsDisplay } from '../components/MatrixDisplay';
import { createMatrix, inverseWithSteps, multiplyMatrices, type Matrix, type VisualStep, fmt } from '../matrixUtils';
import { Frac } from '../fraction';

export const InverseMethodPage: React.FC = () => {
  const [size, setSize] = useState(3);
  const [matrix, setMatrix] = useState<Matrix>(createMatrix(3, 3));
  const [constants, setConstants] = useState<number[]>([0, 0, 0]);
  const [result, setResult] = useState<{
    inverse: Matrix | null;
    solutions: number[] | null;
    steps: VisualStep[];
  } | null>(null);

  const handleSizeChange = (n: number) => {
    setSize(n);
    setMatrix(createMatrix(n, n));
    setConstants(Array(n).fill(0));
    setResult(null);
  };

  const handleConstantChange = (index: number, value: string) => {
    const newConstants = [...constants];
    newConstants[index] = value === '' || value === '-' ? 0 : parseFloat(value) || 0;
    setConstants(newConstants);
  };

  const calculate = () => {
    const { result: inv, steps: invSteps } = inverseWithSteps(matrix);

    if (!inv) {
      setResult({ inverse: null, solutions: null, steps: invSteps });
      return;
    }

    const b = constants.map(c => [c]);
    const x = multiplyMatrices(inv, b);
    const solutions = x.map(row => row[0]);

    const allSteps: VisualStep[] = [
      ...invSteps,
      { description: 'Multiplicar A⁻¹ × b para obtener x:' },
      ...solutions.map((sol, i) => {
        const f = Frac.from(sol);
        return {
          description: `x${i + 1} = ${fmt(sol)}`,
          value: { display: f.toString(), num: f.absN(), den: f.d, isNegative: f.n < 0 }
        };
      })
    ];

    setResult({ inverse: inv, solutions, steps: allSteps });
  };

  return (
    <div className="fade-in">
      <h2 className="text-xl text-[#efefef] font-bold mb-2" style={{ fontFamily: 'Times New Roman' }}>
        Método de Matriz Inversa
      </h2>
      <p className="mb-4 text-sm">
        Resuelve Ax = b calculando x = A⁻¹b. Se muestra la transformación [ A | I ] → [ I | A⁻¹ ].
      </p>
      <div className="awesome-hr" />

      <MatrixInput
        matrix={matrix}
        onChange={setMatrix}
        rows={size}
        cols={size}
        onRowsChange={handleSizeChange}
        onColsChange={handleSizeChange}
        label="Coeficientes (A)"
        maxSize={6}
      />

      <div className="mb-4">
        <div className="text-[#efefef] font-semibold mb-2">Vector de constantes (b)</div>
        <div className="flex gap-2 flex-wrap">
          {constants.map((val, i) => (
            <div key={i} className="flex items-center gap-1">
              <span className="text-sm">b{i + 1}:</span>
              <input
                type="text"
                value={val}
                onChange={e => handleConstantChange(i, e.target.value)}
                className="w-16 h-9 text-center"
              />
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={calculate}
        className="px-6 py-2.5 bg-[#d37e0c] text-white font-bold rounded hover:bg-[#b96f0b] active:shadow-inner cursor-pointer transition-colors text-base"
      >
        Resolver
      </button>

      {result && (
        <div className="mt-6 fade-in">
          <div className="awesome-hr" />
          {result.inverse && (
            <MatrixDisplay matrix={result.inverse} label="A⁻¹ =" />
          )}
          {result.solutions ? (
            <div className="bg-[#363538] rounded-lg p-4 mb-4">
              <div className="text-[#efefef] text-lg mb-2">Solución (x = A⁻¹b):</div>
              {result.solutions.map((sol, i) => {
                const f = Frac.from(sol);
                return (
                  <div key={i} className="text-[#d37e0c] text-lg font-mono">
                    x{i + 1} = {f.toString()}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-[#363538] rounded-lg p-4 text-red-400">
              La matriz no es invertible. El sistema no se puede resolver por este método.
            </div>
          )}
          <VisualStepsDisplay steps={result.steps} />
        </div>
      )}
    </div>
  );
};
