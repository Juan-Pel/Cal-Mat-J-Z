import React, { useState } from 'react';
import { MatrixInput } from '../components/MatrixInput';
import { MatrixDisplay } from '../components/MatrixDisplay';
import { createMatrix, multiplyMatrices, type Matrix } from '../matrixUtils';

export const MultiplicationPage: React.FC = () => {
  const [rowsA, setRowsA] = useState(3);
  const [colsA, setColsA] = useState(3);
  const [rowsB, setRowsB] = useState(3);
  const [colsB, setColsB] = useState(3);
  const [matrixA, setMatrixA] = useState<Matrix>(createMatrix(3, 3));
  const [matrixB, setMatrixB] = useState<Matrix>(createMatrix(3, 3));
  const [result, setResult] = useState<Matrix | null>(null);
  const [error, setError] = useState('');

  const handleRowsAChange = (n: number) => {
    setRowsA(n);
    setMatrixA(createMatrix(n, colsA));
    setResult(null);
  };
  const handleColsAChange = (n: number) => {
    setColsA(n);
    setRowsB(n);
    setMatrixA(createMatrix(rowsA, n));
    setMatrixB(createMatrix(n, colsB));
    setResult(null);
  };
  const handleRowsBChange = (n: number) => {
    setRowsB(n);
    setColsA(n);
    setMatrixA(createMatrix(rowsA, n));
    setMatrixB(createMatrix(n, colsB));
    setResult(null);
  };
  const handleColsBChange = (n: number) => {
    setColsB(n);
    setMatrixB(createMatrix(rowsB, n));
    setResult(null);
  };

  const calculate = () => {
    if (colsA !== rowsB) {
      setError('El número de columnas de A debe ser igual al número de filas de B.');
      setResult(null);
      return;
    }
    setError('');
    setResult(multiplyMatrices(matrixA, matrixB));
  };

  return (
    <div className="fade-in">
      <h2 className="text-xl text-[#efefef] font-bold mb-2" style={{ fontFamily: 'Times New Roman' }}>
        Multiplicación de Matrices
      </h2>
      <p className="mb-4 text-sm">
        Multiplica dos matrices A × B. El número de columnas de A debe coincidir con el número de filas de B.
      </p>
      <div className="awesome-hr" />

      <MatrixInput
        matrix={matrixA}
        onChange={setMatrixA}
        rows={rowsA}
        cols={colsA}
        onRowsChange={handleRowsAChange}
        onColsChange={handleColsAChange}
        label="Matriz A"
      />

      <div className="text-center text-2xl text-[#d37e0c] font-bold my-4">×</div>

      <MatrixInput
        matrix={matrixB}
        onChange={setMatrixB}
        rows={rowsB}
        cols={colsB}
        onRowsChange={handleRowsBChange}
        onColsChange={handleColsBChange}
        label="Matriz B"
      />

      {error && <div className="text-red-400 mb-3">{error}</div>}

      <button
        onClick={calculate}
        className="px-6 py-2.5 bg-[#d37e0c] text-white font-bold rounded hover:bg-[#b96f0b] active:shadow-inner cursor-pointer transition-colors text-base"
      >
        Multiplicar
      </button>

      {result && (
        <div className="mt-6 fade-in">
          <div className="awesome-hr" />
          <MatrixDisplay matrix={result} label="Resultado: A × B =" />
        </div>
      )}
    </div>
  );
};
