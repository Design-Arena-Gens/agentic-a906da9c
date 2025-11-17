'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface SeismicChartProps {
  data: Array<{
    time: string;
    magnitude: number;
    dopDistance: number;
    transceiverCount: number;
  }>;
}

export default function SeismicChart({ data }: SeismicChartProps) {
  return (
    <div className="bg-gray-800 p-4 rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Seismic Activity Timeline</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="time" stroke="#9ca3af" />
          <YAxis yAxisId="left" stroke="#9ca3af" />
          <YAxis yAxisId="right" orientation="right" stroke="#9ca3af" />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '0.5rem',
            }}
          />
          <Legend />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="magnitude"
            stroke="#ef4444"
            strokeWidth={2}
            name="Max Magnitude"
            dot={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="transceiverCount"
            stroke="#fbbf24"
            strokeWidth={2}
            name="Active Transceivers"
            dot={false}
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="dopDistance"
            stroke="#3b82f6"
            strokeWidth={2}
            name="DOP Distance"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
