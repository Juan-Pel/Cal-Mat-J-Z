import React, { useState } from 'react';
import { MatrixInput } from '../components/MatrixInput';
import { MatrixDisplay, VisualStepsDisplay } from '../components/MatrixDisplay';
import { createMatrix, inverseWithSteps, type Matrix, type VisualStep } from '../matrixUtils';

export const InversePage: React.FC = () => {
  const [size, setSize] = useState(3);
  const [matrix, setMatrix] = useState<Matrix>(createMatrix(3, 3));
  const [result, setResult] = useState<{ inverse: Matrix | null; steps: VisualStep[] } | null>(null);

  const handleSizeChange = (n: number) => {
    setSize(n);
    setMatrix(createMatrix(n, n));
    setResult(null);
  };

  const calculate = () => {
    const { result: inv, steps } = inverseWithSteps(matrix);
    setResult({ inverse: inv, steps });
  };

  return (
    <div className="fade-in">
      <h2 className="text-xl text-[#efefef] font-bold mb-2" style={{ fontFamily: 'Times New Roman' }}>
        Matriz Inversa
      </h2>
      <p className="mb-4 text-sm">
        Calcula la inversa de una matriz cuadrada usando el método de Gauss-Jordan.
        El paso a paso muestra la transformación [ A | I ] → [ I | A⁻¹ ].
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
        Calcular Inversa
      </button>

      {result && (
        <div className="mt-6 fade-in">
          <div className="awesome-hr" />
          {result.inverse ? (
            <MatrixDisplay matrix={result.inverse} label="A⁻¹ =" />
          ) : (
            <div className="bg-[#363538] rounded-lg p-4 text-red-400">
              La matriz no es invertible (determinante = 0).
            </div>
          )}
          <VisualStepsDisplay steps={result.steps} />
        </div>
      )}
    </div>
  );
};
