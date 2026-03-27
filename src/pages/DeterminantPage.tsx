import React, { useState } from 'react';
import { MatrixInput } from '../components/MatrixInput';
import { VisualStepsDisplay } from '../components/MatrixDisplay';
import { createMatrix, determinantWithSteps, type Matrix, type VisualStep, fmt } from '../matrixUtils';

export const DeterminantPage: React.FC = () => {
  const [size, setSize] = useState(3);
  const [matrix, setMatrix] = useState<Matrix>(createMatrix(3, 3));
  const [result, setResult] = useState<{ value: number; steps: VisualStep[] } | null>(null);

  const handleSizeChange = (n: number) => {
    setSize(n);
    setMatrix(createMatrix(n, n));
    setResult(null);
  };

  const calculate = () => {
    const { value, steps } = determinantWithSteps(matrix);
    setResult({ value, steps });
  };

  return (
    <div className="fade-in">
      <h2 className="text-xl text-[#efefef] font-bold mb-2" style={{ fontFamily: 'Times New Roman' }}>
        Determinante de una Matriz
      </h2>
      <p className="mb-4 text-sm">
        Calcula el determinante de una matriz cuadrada con solución paso a paso.
      </p>
      <div className="awesome-hr" />

      <MatrixInput
        matrix={matrix}
        onChange={setMatrix}
        rows={size}
        cols={size}
        onRowsChange={handleSizeChange}
        onColsChange={handleSizeChange}
        label="Matriz A"
        maxSize={8}
      />

      <button
        onClick={calculate}
        className="px-6 py-2.5 bg-[#d37e0c] text-white font-bold rounded hover:bg-[#b96f0b] active:shadow-inner cursor-pointer transition-colors text-base"
      >
        Calcular Determinante
      </button>

      {result && (
        <div className="mt-6 fade-in">
          <div className="awesome-hr" />
          <div className="bg-[#363538] rounded-lg p-4 mb-4">
            <span className="text-[#efefef] text-lg">Resultado: </span>
            <span className="text-[#d37e0c] text-2xl font-bold font-mono">det(A) = {fmt(result.value)}</span>
          </div>
          <VisualStepsDisplay steps={result.steps} />
        </div>
      )}
    </div>
  );
};


// RXN0YSBsaW5lYSBkZSBjb2RpZ28gZ2FyYW50aXphIGxhIGF1dGVudGljaWRhZCB5IHZlcmlmaWNhY2lvbiBkZSBwcm9waWVkYWQgZGUgWmV0bmVy