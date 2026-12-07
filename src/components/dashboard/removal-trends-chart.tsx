"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { MonthlyDatum } from "@/hooks/use-review-stats";

export function RemovalTrendsChart({ data, loading }: { data: MonthlyDatum[]; loading: boolean }) {
    if (loading) {
        return (
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-5 h-[368px] flex justify-center items-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
                <span className="ml-2 text-gray-300">Loading chart...</span>
            </div>
        );
    }
    
    return (
        <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-5">
            <h3 className="text-lg font-bold text-white mb-4">Removal Trends</h3>
            <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                        <XAxis dataKey="month" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip
                            contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', border: '1px solid #4b5563' }}
                            labelStyle={{ color: '#e5e7eb' }}
                        />
                        <Legend wrapperStyle={{ color: '#e5e7eb' }} />
                        <Bar dataKey="requests" fill="#60a5fa" name="Submitted" />
                        <Bar dataKey="successes" fill="#34d399" name="Successful" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
