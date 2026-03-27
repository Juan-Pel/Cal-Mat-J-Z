import React, { useState } from 'react';
import { MatrixInput } from '../components/MatrixInput';
import { MatrixDisplay } from '../components/MatrixDisplay';
import { createMatrix, addMatrices, subtractMatrices, type Matrix } from '../matrixUtils';

export const AddSubPage: React.FC = () => {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [matrixA, setMatrixA] = useState<Matrix>(createMatrix(3, 3));
  const [matrixB, setMatrixB] = useState<Matrix>(createMatrix(3, 3));
  const [result, setResult] = useState<{ matrix: Matrix; op: string } | null>(null);

  const handleRowsChange = (n: number) => {
    setRows(n);
    setMatrixA(createMatrix(n, cols));
    setMatrixB(createMatrix(n, cols));
    setResult(null);
  };
  const handleColsChange = (n: number) => {
    setCols(n);
    setMatrixA(createMatrix(rows, n));
    setMatrixB(createMatrix(rows, n));
    setResult(null);
  };

  const calculate = (op: 'add' | 'sub') => {
    const res = op === 'add' ? addMatrices(matrixA, matrixB) : subtractMatrices(matrixA, matrixB);
    setResult({ matrix: res, op: op === 'add' ? '+' : '-' });
  };

  return (
    <div className="fade-in">
      <h2 className="text-xl text-[#efefef] font-bold mb-2" style={{ fontFamily: 'Times New Roman' }}>
        Suma / Resta de Matrices
      </h2>
      <p className="mb-4 text-sm">
        Suma o resta dos matrices del mismo tamaño.
      </p>
      <div className="awesome-hr" />

      <MatrixInput
        matrix={matrixA}
        onChange={setMatrixA}
        rows={rows}
        cols={cols}
        onRowsChange={handleRowsChange}
        onColsChange={handleColsChange}
        label="Matriz A"
      />

      <MatrixInput
        matrix={matrixB}
        onChange={setMatrixB}
        rows={rows}
        cols={cols}
        onRowsChange={handleRowsChange}
        onColsChange={handleColsChange}
        label="Matriz B"
        showSizeControls={false}
      />

      <div className="flex gap-3">
        <button
          onClick={() => calculate('add')}
          className="px-6 py-2.5 bg-[#d37e0c] text-white font-bold rounded hover:bg-[#b96f0b] active:shadow-inner cursor-pointer transition-colors text-base"
        >
          A + B
        </button>
        <button
          onClick={() => calculate('sub')}
          className="px-6 py-2.5 bg-[#d37e0c] text-white font-bold rounded hover:bg-[#b96f0b] active:shadow-inner cursor-pointer transition-colors text-base"
        >
          A − B
        </button>
      </div>

      {result && (
        <div className="mt-6 fade-in">
          <div className="awesome-hr" />
          <MatrixDisplay matrix={result.matrix} label={`Resultado: A ${result.op} B =`} />
        </div>
      )}
    </div>
  );
};
