'use client';

import { TransceiverData } from '@/lib/jonesMatrix';

interface WorldMapProps {
  transceivers: TransceiverData[];
  earthquake: any;
}

export default function WorldMap({ transceivers, earthquake }: WorldMapProps) {
  // Simple SVG world map representation
  const width = 1000;
  const height = 500;

  // Convert lat/lon to SVG coordinates (simple equirectangular projection)
  const latLonToXY = (lat: number, lon: number) => {
    const x = ((lon + 180) / 360) * width;
    const y = ((90 - lat) / 180) * height;
    return { x, y };
  };

  return (
    <div className="relative w-full bg-gray-800 rounded-lg overflow-hidden">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
        {/* Background */}
        <rect width={width} height={height} fill="#1a202c" />

        {/* Grid lines */}
        {[...Array(19)].map((_, i) => {
          const y = (i * height) / 18;
          return (
            <line
              key={`h-${i}`}
              x1={0}
              y1={y}
              x2={width}
              y2={y}
              stroke="#2d3748"
              strokeWidth="1"
            />
          );
        })}
        {[...Array(37)].map((_, i) => {
          const x = (i * width) / 36;
          return (
            <line
              key={`v-${i}`}
              x1={x}
              y1={0}
              x2={x}
              y2={height}
              stroke="#2d3748"
              strokeWidth="1"
            />
          );
        })}

        {/* Earthquake epicenter */}
        {earthquake && (
          <>
            <circle
              cx={latLonToXY(earthquake.epicenterLat, earthquake.epicenterLon).x}
              cy={latLonToXY(earthquake.epicenterLat, earthquake.epicenterLon).y}
              r={20}
              fill="none"
              stroke="#ef4444"
              strokeWidth="2"
              opacity="0.6"
            >
              <animate
                attributeName="r"
                from="10"
                to="50"
                dur="2s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                from="0.8"
                to="0"
                dur="2s"
                repeatCount="indefinite"
              />
            </circle>
            <circle
              cx={latLonToXY(earthquake.epicenterLat, earthquake.epicenterLon).x}
              cy={latLonToXY(earthquake.epicenterLat, earthquake.epicenterLon).y}
              r={8}
              fill="#ef4444"
            />
          </>
        )}

        {/* Transceivers */}
        {transceivers.map((trx) => {
          const pos = latLonToXY(trx.lat, trx.lon);
          const isActive = trx.seismicSignature !== null;

          return (
            <g key={trx.id}>
              {/* Alert ring for active detection */}
              {isActive && (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={15}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="2"
                >
                  <animate
                    attributeName="r"
                    from="8"
                    to="25"
                    dur="1.5s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    from="1"
                    to="0"
                    dur="1.5s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}

              {/* Transceiver marker */}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={6}
                fill={isActive ? '#fbbf24' : '#3b82f6'}
                stroke="#ffffff"
                strokeWidth="2"
              />

              {/* Label */}
              <text
                x={pos.x}
                y={pos.y - 12}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="12"
                fontWeight="bold"
              >
                {trx.id}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
