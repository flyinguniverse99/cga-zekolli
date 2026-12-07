"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { useQueueWithProfiles } from '@/hooks/use-queue-with-profiles';

const COLORS = {
  completed: '#34d399', // green-400
  submitted: '#f59e0b', // amber-500
  pending: '#60a5fa',   // blue-400
  failed: '#f87171',    // red-400
};

export function StatusBreakdownChart() {
  const { stats, loading } = useQueueWithProfiles();

  if (loading) {
    return <div className="h-64 bg-gray-800/50 border border-gray-700/50 rounded-lg animate-pulse" />;
  }
  
  const data = [
    { name: 'Successful', value: stats.completed },
    { name: 'In Progress', value: stats.submitted },
    { name: 'Pending', value: stats.pending },
    { name: 'Failed', value: stats.failed },
  ].filter(item => item.value > 0);

  if (data.length === 0) {
    return (
      <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-5 text-center">
        <h3 className="text-lg font-bold text-white mb-4">Submission Status</h3>
        <p className="text-gray-400">No submission data available yet.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-5">
      <h3 className="text-lg font-bold text-white mb-4">Submission Status Breakdown</h3>
      <div style={{ width: '100%', height: 250 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              nameKey="name"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[entry.name.toLowerCase().replace(' ', '') as keyof typeof COLORS]} />
              ))}
            </Pie>
            <Tooltip
                contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', border: '1px solid #4b5563' }}
                labelStyle={{ color: '#e5e7eb' }}
            />
            <Legend wrapperStyle={{ color: '#e5e7eb', fontSize: '14px' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
