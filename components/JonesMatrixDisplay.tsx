'use client';

import { JonesMatrix } from '@/lib/jonesMatrix';

interface JonesMatrixDisplayProps {
  matrix: JonesMatrix;
  label: string;
}

export default function JonesMatrixDisplay({ matrix, label }: JonesMatrixDisplayProps) {
  const formatComplex = (c: { re: number; im: number }) => {
    const real = c.re.toFixed(3);
    const imag = Math.abs(c.im).toFixed(3);
    const sign = c.im >= 0 ? '+' : '-';
    return `${real}${sign}${imag}i`;
  };

  return (
    <div className="bg-gray-800 p-4 rounded-lg">
      <h4 className="text-sm font-semibold mb-3 text-blue-400">{label}</h4>
      <div className="font-mono text-xs">
        <div className="flex items-center gap-2">
          <span className="text-gray-500">⎡</span>
          <div className="flex flex-col gap-1">
            <div className="flex gap-4">
              <span className="text-green-400">{formatComplex(matrix.j11)}</span>
              <span className="text-green-400">{formatComplex(matrix.j12)}</span>
            </div>
            <div className="flex gap-4">
              <span className="text-green-400">{formatComplex(matrix.j21)}</span>
              <span className="text-green-400">{formatComplex(matrix.j22)}</span>
            </div>
          </div>
          <span className="text-gray-500">⎤</span>
        </div>
      </div>
    </div>
  );
}
