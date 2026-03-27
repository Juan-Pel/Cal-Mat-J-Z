import React, { useState } from 'react';
import { MatrixInput } from '../components/MatrixInput';
import { MatrixDisplay } from '../components/MatrixDisplay';
import { createMatrix, transpose, type Matrix } from '../matrixUtils';

export const TransposePage: React.FC = () => {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [matrix, setMatrix] = useState<Matrix>(createMatrix(3, 3));
  const [result, setResult] = useState<Matrix | null>(null);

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
    setResult(transpose(matrix));
  };

  return (
    <div className="fade-in">
      <h2 className="text-xl text-[#efefef] font-bold mb-2" style={{ fontFamily: 'Times New Roman' }}>
        Matriz Transpuesta
      </h2>
      <p className="mb-4 text-sm">
        Calcula la transpuesta de una matriz (intercambia filas por columnas).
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
        Transponer
      </button>

      {result && (
        <div className="mt-6 fade-in">
          <div className="awesome-hr" />
          <MatrixDisplay matrix={result} label="Aᵀ =" />
        </div>
      )}
    </div>
  );
};
