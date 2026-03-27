import React, { useState } from 'react';
import { MatrixInput } from '../components/MatrixInput';
import { MatrixDisplay, VisualStepsDisplay } from '../components/MatrixDisplay';
import { createMatrix, gaussJordan, type Matrix, type VisualStep } from '../matrixUtils';

export const GaussJordanPage: React.FC = () => {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(4);
  const [matrix, setMatrix] = useState<Matrix>(createMatrix(3, 4));
  const [result, setResult] = useState<{ matrix: Matrix; steps: VisualStep[] } | null>(null);

  const handleRowsChange = (n: number) => {
    setRows(n);
    setCols(n + 1);
    setMatrix(createMatrix(n, n + 1));
    setResult(null);
  };
  const handleColsChange = (n: number) => {
    setCols(n);
    setMatrix(createMatrix(rows, n));
    setResult(null);
  };

  const calculate = () => {
    const res = gaussJordan(matrix);
    setResult({ matrix: res.result, steps: res.steps });
  };

  return (
    <div className="fade-in">
      <h2 className="text-xl text-[#efefef] font-bold mb-2" style={{ fontFamily: 'Times New Roman' }}>
        Método de Gauss-Jordan
      </h2>
      <p className="mb-4 text-sm">
        Resuelve sistemas de ecuaciones lineales usando eliminación de Gauss-Jordan.
        La última columna representa los términos independientes.
      </p>
      <div className="awesome-hr" />

      <MatrixInput
        matrix={matrix}
        onChange={setMatrix}
        rows={rows}
        cols={cols}
        onRowsChange={handleRowsChange}
        onColsChange={handleColsChange}
        label="Matriz Aumentada [A|b]"
      />

      <button
        onClick={calculate}
        className="px-6 py-2.5 bg-[#d37e0c] text-white font-bold rounded hover:bg-[#b96f0b] active:shadow-inner cursor-pointer transition-colors text-base"
      >
        Resolver
      </button>

      {result && (
        <div className="mt-6 fade-in">
          <div className="awesome-hr" />
          <MatrixDisplay matrix={result.matrix} label="Forma escalonada reducida:" />
          <VisualStepsDisplay steps={result.steps} />
        </div>
      )}
    </div>
  );
};
