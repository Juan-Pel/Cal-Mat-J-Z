import React, { useCallback } from 'react';
import type { Matrix } from '../matrixUtils';

interface MatrixInputProps {
  matrix: Matrix;
  onChange: (matrix: Matrix) => void;
  rows: number;
  cols: number;
  onRowsChange: (n: number) => void;
  onColsChange: (n: number) => void;
  label?: string;
  showSizeControls?: boolean;
  maxSize?: number;
}

export const MatrixInput: React.FC<MatrixInputProps> = ({
  matrix,
  onChange,
  rows,
  cols,
  onRowsChange,
  onColsChange,
  label = 'Matriz',
  showSizeControls = true,
  maxSize = 10,
}) => {
  const handleCellChange = useCallback(
    (i: number, j: number, value: string) => {
      const newMatrix = matrix.map(row => [...row]);
      const parsed = value === '' || value === '-' ? 0 : parseFloat(value);
      newMatrix[i][j] = isNaN(parsed) ? 0 : parsed;
      onChange(newMatrix);
    },
    [matrix, onChange]
  );

  const handleClear = () => {
    const newMatrix = Array.from({ length: rows }, () => Array(cols).fill(0));
    onChange(newMatrix);
  };

  const handleRandom = () => {
    const newMatrix = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => Math.floor(Math.random() * 19) - 9)
    );
    onChange(newMatrix);
  };

  const handleIdentity = () => {
    if (rows !== cols) return;
    const newMatrix = Array.from({ length: rows }, (_, i) =>
      Array.from({ length: cols }, (_, j) => (i === j ? 1 : 0))
    );
    onChange(newMatrix);
  };

  return (
    <div className="mb-6">
      <div className="flex items-center gap-3 mb-3 flex-wrap">
        <span className="text-[#efefef] font-semibold text-lg">{label}</span>
        {showSizeControls && (
          <div className="flex items-center gap-2">
            <label className="text-sm">Filas:</label>
            <select
              value={rows}
              onChange={e => onRowsChange(parseInt(e.target.value))}
              className="bg-[#363538] border border-[#555] text-white rounded px-2 py-1 text-sm outline-none focus:border-[#d37e0c] cursor-pointer"
            >
              {Array.from({ length: maxSize }, (_, i) => (
                <option key={i + 1} value={i + 1}>{i + 1}</option>
              ))}
            </select>
            <label className="text-sm">Cols:</label>
            <select
              value={cols}
              onChange={e => onColsChange(parseInt(e.target.value))}
              className="bg-[#363538] border border-[#555] text-white rounded px-2 py-1 text-sm outline-none focus:border-[#d37e0c] cursor-pointer"
            >
              {Array.from({ length: maxSize }, (_, i) => (
                <option key={i + 1} value={i + 1}>{i + 1}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="inline-flex items-stretch">
          {/* Left bracket */}
          <div className="w-2 border-l-2 border-t-2 border-b-2 border-[#d37e0c] rounded-l-sm mr-1 min-h-full" />
          
          <table className="border-collapse">
            <tbody>
              {Array.from({ length: rows }, (_, i) => (
                <tr key={i}>
                  {Array.from({ length: cols }, (_, j) => (
                    <td key={j} className="p-1">
                      <input
                        type="text"
                        value={matrix[i]?.[j] === 0 ? '0' : (matrix[i]?.[j]?.toString() ?? '0')}
                        onChange={e => handleCellChange(i, j, e.target.value)}
                        className="w-16 h-9 text-center"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          {/* Right bracket */}
          <div className="w-2 border-r-2 border-t-2 border-b-2 border-[#d37e0c] rounded-r-sm ml-1 min-h-full" />
        </div>
      </div>

      <div className="flex gap-2 mt-2 flex-wrap">
        <button
          onClick={handleRandom}
          className="px-3 py-1.5 bg-[#49484a] border border-[#333] text-white rounded text-sm hover:bg-[#555] active:shadow-inner cursor-pointer transition-colors"
        >
           Aleatorio
        </button>
        <button
          onClick={handleClear}
          className="px-3 py-1.5 bg-[#49484a] border border-[#333] text-white rounded text-sm hover:bg-[#555] active:shadow-inner cursor-pointer transition-colors"
        >
          🗑️ Limpiar
        </button>
        {rows === cols && (
          <button
            onClick={handleIdentity}
            className="px-3 py-1.5 bg-[#49484a] border border-[#333] text-white rounded text-sm hover:bg-[#555] active:shadow-inner cursor-pointer transition-colors"
          >
            𝐈 Identidad
          </button>
        )}
      </div>
    </div>
  );
};

// RXN0YSBsaW5lYSBkZSBjb2RpZ28gZ2FyYW50aXphIGxhIGF1dGVudGljaWRhZCB5IHZlcmlmaWNhY2lvbiBkZSBwcm9waWVkYWQgZGUgWmV0bmVy