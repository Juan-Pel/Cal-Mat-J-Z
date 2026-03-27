import React, { useState } from 'react';
import { MatrixInput } from '../components/MatrixInput';
import { MatrixDisplay } from '../components/MatrixDisplay';
import { createMatrix, matrixPower, type Matrix } from '../matrixUtils';

export const PowerPage: React.FC = () => {
  const [size, setSize] = useState(3);
  const [power, setPower] = useState(2);
  const [matrix, setMatrix] = useState<Matrix>(createMatrix(3, 3));
  const [result, setResult] = useState<Matrix | null>(null);

  const handleSizeChange = (n: number) => {
    setSize(n);
    setMatrix(createMatrix(n, n));
    setResult(null);
  };

  const calculate = () => {
    if (power < 0) return;
    setResult(matrixPower(matrix, power));
  };

  return (
    <div className="fade-in">
      <h2 className="text-xl text-[#efefef] font-bold mb-2" style={{ fontFamily: 'Times New Roman' }}>
        Potencia de una Matriz
      </h2>
      <p className="mb-4 text-sm">
        Calcula A^n para una matriz cuadrada A y un exponente entero no negativo n.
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

      <div className="flex items-center gap-3 mb-4">
        <label className="text-[#efefef]">Exponente (n):</label>
        <input
          type="number"
          min={0}
          max={20}
          value={power}
          onChange={e => setPower(parseInt(e.target.value) || 0)}
          className="w-20 h-9 text-center"
        />
      </div>

      <button
        onClick={calculate}
        className="px-6 py-2.5 bg-[#d37e0c] text-white font-bold rounded hover:bg-[#b96f0b] active:shadow-inner cursor-pointer transition-colors text-base"
      >
        Calcular Potencia
      </button>

      {result && (
        <div className="mt-6 fade-in">
          <div className="awesome-hr" />
          <MatrixDisplay matrix={result} label={`A^${power} =`} />
        </div>
      )}
    </div>
  );
};
