import React, { useState } from 'react';
import { MatrixInput } from '../components/MatrixInput';
import { VisualStepsDisplay } from '../components/MatrixDisplay';
import { createMatrix, cramer, type Matrix, type VisualStep } from '../matrixUtils';
import { Frac } from '../fraction';

export const CramerPage: React.FC = () => {
  const [size, setSize] = useState(3);
  const [matrix, setMatrix] = useState<Matrix>(createMatrix(3, 3));
  const [constants, setConstants] = useState<number[]>([0, 0, 0]);
  const [result, setResult] = useState<{ solutions: number[] | null; solutionFracs: Frac[] | null; steps: VisualStep[] } | null>(null);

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
    setResult(cramer(matrix, constants));
  };

  return (
    <div className="fade-in">
      <h2 className="text-xl text-[#efefef] font-bold mb-2" style={{ fontFamily: 'Times New Roman' }}>
        Regla de Cramer
      </h2>
      <p className="mb-4 text-sm">
        Resuelve un sistema de ecuaciones lineales usando la Regla de Cramer.
        Se muestra cada matriz Di donde se reemplaza la columna i por el vector de constantes.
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
        Resolver con Cramer
      </button>

      {result && (
        <div className="mt-6 fade-in">
          <div className="awesome-hr" />
          {result.solutions ? (
            <div className="bg-[#363538] rounded-lg p-4 mb-4">
              <div className="text-[#efefef] text-lg mb-2">Solución:</div>
              {result.solutionFracs && result.solutionFracs.map((frac, i) => (
                <div key={i} className="text-[#d37e0c] text-lg font-mono">
                  x{i + 1} = {frac.toString()}
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#363538] rounded-lg p-4 text-red-400">
              El sistema no tiene solución única.
            </div>
          )}
          <VisualStepsDisplay steps={result.steps} />
        </div>
      )}
    </div>
  );
};
