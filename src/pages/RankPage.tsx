import React, { useState } from 'react';
import { MatrixInput } from '../components/MatrixInput';
import { VisualStepsDisplay } from '../components/MatrixDisplay';
import { createMatrix, matrixRank, type Matrix, type VisualStep } from '../matrixUtils';

export const RankPage: React.FC = () => {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [matrix, setMatrix] = useState<Matrix>(createMatrix(3, 3));
  const [result, setResult] = useState<{ rank: number; steps: VisualStep[] } | null>(null);

  const handleRowsChange = (n: number) => {
    setRows(n);
    setMatrix(createMatrix(n, cols));
    setResult(null);
  };
  const handleColsChange = (n: number) => {
    setCols(n);
    setMatrix(createMatrix(rows, n));
    setResult(null);
  };

  const calculate = () => {
    setResult(matrixRank(matrix));
  };

  return (
    <div className="fade-in">
      <h2 className="text-xl text-[#efefef] font-bold mb-2" style={{ fontFamily: 'Times New Roman' }}>
        Rango de una Matriz
      </h2>
      <p className="mb-4 text-sm">
        Calcula el rango de una matriz mediante eliminación gaussiana.
      </p>
      <div className="awesome-hr" />

      <MatrixInput
        matrix={matrix}
        onChange={setMatrix}
        rows={rows}
        cols={cols}
        onRowsChange={handleRowsChange}
        onColsChange={handleColsChange}
        label="Matriz A"
      />

      <button
        onClick={calculate}
        className="px-6 py-2.5 bg-[#d37e0c] text-white font-bold rounded hover:bg-[#b96f0b] active:shadow-inner cursor-pointer transition-colors text-base"
      >
        Calcular Rango
      </button>

      {result && (
        <div className="mt-6 fade-in">
          <div className="awesome-hr" />
          <div className="bg-[#363538] rounded-lg p-4 mb-4">
            <span className="text-[#efefef] text-lg">Resultado: </span>
            <span className="text-[#d37e0c] text-2xl font-bold font-mono">Rango = {result.rank}</span>
          </div>
          <VisualStepsDisplay steps={result.steps} />
        </div>
      )}
    </div>
  );
};
