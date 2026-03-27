import React, { useState } from 'react';
import type { Matrix, VisualStep, FracValue, DisplayMatrix } from '../matrixUtils';
import { Frac } from '../fraction';

interface MatrixDisplayProps {
  matrix: Matrix;
  label?: string;
  compact?: boolean;
}

/** Format a number as a FracValue for display */
function numToFracValue(n: number): FracValue {
  const f = Frac.from(n);
  return {
    display: f.toString(),
    num: f.absN(),
    den: f.d,
    isNegative: f.n < 0,
  };
}

/** Renders a fraction value nicely: integers inline, fractions stacked */
const FracCell: React.FC<{ value: FracValue; className?: string }> = ({ value, className = '' }) => {
  if (value.den === 1) {
    // Integer
    return <span className={className}>{value.isNegative ? `-${value.num}` : `${value.num}`}</span>;
  }
  // Fraction: show as stacked fraction with horizontal line
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`}>
      {value.isNegative && <span className="text-[0.85em]">−</span>}
      <span className="inline-flex flex-col items-center leading-none">
        <span className="text-[0.78em] pb-[1px]">{value.num}</span>
        <span className="border-t border-current w-full min-w-[1em]" />
        <span className="text-[0.78em] pt-[1px]">{value.den}</span>
      </span>
    </span>
  );
};

/** Renders a single matrix with brackets (from number[][]) */
export const MatrixDisplay: React.FC<MatrixDisplayProps> = ({ matrix, label, compact = false }) => {
  const cellClass = compact
    ? 'px-2 py-1 text-center text-white font-mono text-xs min-w-[36px]'
    : 'px-3 py-2 text-center text-white font-mono text-sm min-w-[50px]';

  return (
    <div className={compact ? 'my-2 inline-block' : 'my-4'}>
      {label && <div className="text-[#efefef] font-semibold mb-2">{label}</div>}
      <div className="overflow-x-auto">
        <div className="inline-flex items-stretch">
          <div className="w-2 border-l-2 border-t-2 border-b-2 border-[#d37e0c] rounded-l-sm mr-1" />
          <table className="border-collapse">
            <tbody>
              {matrix.map((row, i) => (
                <tr key={i}>
                  {row.map((val, j) => {
                    const fv = numToFracValue(val);
                    return (
                      <td key={j} className={cellClass}>
                        <FracCell value={fv} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="w-2 border-r-2 border-t-2 border-b-2 border-[#d37e0c] rounded-r-sm ml-1" />
        </div>
      </div>
    </div>
  );
};

/** Renders a DisplayMatrix (fraction-based) with brackets */
const DisplayMatrixView: React.FC<{
  matrix: DisplayMatrix;
  label?: string;
  compact?: boolean;
}> = ({ matrix, label, compact = false }) => {
  const cellClass = compact
    ? 'px-2 py-1 text-center text-white font-mono text-xs min-w-[36px]'
    : 'px-3 py-2 text-center text-white font-mono text-sm min-w-[50px]';

  return (
    <div className={compact ? 'my-2 inline-block' : 'my-4'}>
      {label && <div className="text-[#efefef] font-semibold mb-2">{label}</div>}
      <div className="overflow-x-auto">
        <div className="inline-flex items-stretch">
          <div className="w-2 border-l-2 border-t-2 border-b-2 border-[#d37e0c] rounded-l-sm mr-1" />
          <table className="border-collapse">
            <tbody>
              {matrix.map((row, i) => (
                <tr key={i}>
                  {row.map((val, j) => (
                    <td key={j} className={cellClass}>
                      <FracCell value={val} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="w-2 border-r-2 border-t-2 border-b-2 border-[#d37e0c] rounded-r-sm ml-1" />
        </div>
      </div>
    </div>
  );
};

/** Renders an augmented matrix [Left | Right] with a vertical divider */
const AugmentedDisplayView: React.FC<{
  left: DisplayMatrix;
  right: DisplayMatrix;
  highlightRows?: number[];
  compact?: boolean;
}> = ({ left, right, highlightRows = [], compact = false }) => {
  const cellClass = compact
    ? 'px-2 py-1 text-center font-mono text-xs min-w-[36px]'
    : 'px-3 py-2 text-center font-mono text-sm min-w-[50px]';

  return (
    <div className="overflow-x-auto my-2">
      <div className="inline-flex items-stretch">
        {/* Left bracket */}
        <div className="w-2 border-l-2 border-t-2 border-b-2 border-[#d37e0c] rounded-l-sm mr-1" />
        <table className="border-collapse">
          <tbody>
            {left.map((row, i) => {
              const isHighlighted = highlightRows.includes(i);
              const rowBg = isHighlighted ? 'bg-[#4a3a20]' : '';
              return (
                <tr key={i} className={rowBg}>
                  {row.map((val, j) => (
                    <td key={`l-${j}`} className={`${cellClass} ${isHighlighted ? 'text-[#f0c070]' : 'text-white'}`}>
                      <FracCell value={val} className={isHighlighted ? 'text-[#f0c070]' : ''} />
                    </td>
                  ))}
                  {/* Divider */}
                  <td className="px-1">
                    <div className="w-[2px] h-full bg-[#d37e0c] mx-auto" style={{ minHeight: '20px' }} />
                  </td>
                  {right[i].map((val, j) => (
                    <td key={`r-${j}`} className={`${cellClass} ${isHighlighted ? 'text-[#f0c070]' : 'text-[#8cb8e0]'}`}>
                      <FracCell value={val} className={isHighlighted ? 'text-[#f0c070]' : 'text-[#8cb8e0]'} />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
        {/* Right bracket */}
        <div className="w-2 border-r-2 border-t-2 border-b-2 border-[#d37e0c] rounded-r-sm ml-1" />
      </div>
    </div>
  );
};

/** Renders a single DisplayMatrix with optional row highlighting */
const StepDisplayView: React.FC<{
  matrix: DisplayMatrix;
  highlightRows?: number[];
  compact?: boolean;
}> = ({ matrix, highlightRows = [], compact = false }) => {
  const cellClass = compact
    ? 'px-2 py-1 text-center font-mono text-xs min-w-[36px]'
    : 'px-3 py-2 text-center font-mono text-sm min-w-[50px]';

  return (
    <div className="overflow-x-auto my-2">
      <div className="inline-flex items-stretch">
        <div className="w-2 border-l-2 border-t-2 border-b-2 border-[#888] rounded-l-sm mr-1" />
        <table className="border-collapse">
          <tbody>
            {matrix.map((row, i) => {
              const isHighlighted = highlightRows.includes(i);
              const rowBg = isHighlighted ? 'bg-[#4a3a20]' : '';
              return (
                <tr key={i} className={rowBg}>
                  {row.map((val, j) => (
                    <td key={j} className={`${cellClass} ${isHighlighted ? 'text-[#f0c070]' : 'text-white'}`}>
                      <FracCell value={val} className={isHighlighted ? 'text-[#f0c070]' : ''} />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="w-2 border-r-2 border-t-2 border-b-2 border-[#888] rounded-r-sm ml-1" />
      </div>
    </div>
  );
};

/** Visual step-by-step display with matrices rendered at each step */
interface VisualStepsDisplayProps {
  steps: VisualStep[];
  title?: string;
}

export const VisualStepsDisplay: React.FC<VisualStepsDisplayProps> = ({
  steps,
  title = 'Solución paso a paso'
}) => {
  const [showSteps, setShowSteps] = useState(false);

  if (steps.length === 0) return null;

  return (
    <div className="my-4">
      <button
        onClick={() => setShowSteps(!showSteps)}
        className="flex items-center gap-2 text-[#d37e0c] cursor-pointer bg-transparent border border-[#555] rounded px-4 py-2 hover:bg-[#363538] transition-colors text-sm"
      >
        <span className="text-base">{showSteps ? '▼' : '▶'}</span>
        <span className="font-semibold">📝 {title}</span>
        <span className="text-[#888] text-xs ml-2">({steps.length} pasos)</span>
      </button>

      {showSteps && (
        <div className="mt-3 border-l-2 border-[#555] pl-4 space-y-4 fade-in">
          {steps.map((step, i) => (
            <div key={i} className="bg-[#363538] rounded-lg p-3">
              <div className="flex items-start gap-2 mb-1">
                <span className="bg-[#d37e0c] text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span className="text-[#d4d4d4] text-sm">{step.description}</span>
              </div>

              {/* Augmented matrix [Left | Right] */}
              {step.leftMatrix && step.rightMatrix && (
                <AugmentedDisplayView
                  left={step.leftMatrix}
                  right={step.rightMatrix}
                  highlightRows={step.highlightRows}
                  compact
                />
              )}

              {/* Single matrix */}
              {step.matrix && !step.leftMatrix && (
                <StepDisplayView
                  matrix={step.matrix}
                  highlightRows={step.highlightRows}
                  compact
                />
              )}

              {/* Scalar result */}
              {step.value !== undefined && (
                <div className="mt-1 text-[#d37e0c] font-bold font-mono text-sm inline-flex items-center gap-1">
                  <span>= </span>
                  <FracCell value={step.value} className="text-[#d37e0c]" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/** Renders a DisplayMatrix result with fractions */
export const FracMatrixDisplay: React.FC<{
  matrix: DisplayMatrix;
  label?: string;
}> = ({ matrix, label }) => {
  return <DisplayMatrixView matrix={matrix} label={label} />;
};

/** Simple text-based steps display (legacy) */
interface StepsDisplayProps {
  steps: string[];
  title?: string;
}

export const StepsDisplay: React.FC<StepsDisplayProps> = ({ steps, title = 'Solución paso a paso' }) => {
  const [showSteps, setShowSteps] = useState(false);

  return (
    <div className="my-4">
      <button
        onClick={() => setShowSteps(!showSteps)}
        className="flex items-center gap-2 text-[#d37e0c] cursor-pointer bg-transparent border border-[#555] rounded px-4 py-2 hover:bg-[#363538] transition-colors text-sm"
      >
        <span className="text-base">{showSteps ? '▼' : '▶'}</span>
        <span className="font-semibold">📝 {title}</span>
      </button>

      {showSteps && (
        <div className="mt-3 step-detail fade-in">
          {steps.map((step, i) => (
            <div key={i} className="py-1">
              <span className="text-[#d37e0c] mr-2">Paso {i + 1}:</span>
              {step}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};


// RXN0YSBsaW5lYSBkZSBjb2RpZ28gZ2FyYW50aXphIGxhIGF1dGVudGljaWRhZCB5IHZlcmlmaWNhY2lvbiBkZSBwcm9waWVkYWQgZGUgWmV0bmVy
