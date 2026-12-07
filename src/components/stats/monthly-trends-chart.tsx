"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { MonthlyDatum } from "@/hooks/use-review-stats";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number | string }>;
  label?: string | number;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-2 bg-slate-800 border border-slate-700 rounded-md shadow-lg">
        <p className="text-slate-300 font-semibold">{label}</p>
        <p style={{ color: "#8884d8" }}>{`Requests: ${payload[0].value}`}</p>
        <p style={{ color: "#82ca9d" }}>{`Successes: ${payload[1].value}`}</p>
        <p className="text-cyan-400">{`Success Rate: ${payload[2].value}%`}</p>
      </div>
    );
  }
  return null;
};

export function MonthlyTrendsChart({ data }: { data: MonthlyDatum[] }) {
  if (!data || data.length === 0) {
    return (
      <Card className="bg-slate-800/30 border-slate-700/50">
        <CardHeader>
          <CardTitle>Monthly Trends</CardTitle>
          <CardDescription>No data available for the selected period.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center text-slate-400">
            Not enough data to display.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-slate-800/30 border-slate-700/50">
      <CardHeader>
        <CardTitle>Monthly Trends</CardTitle>
        <CardDescription>
          Monthly review removal requests and success rates.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <XAxis dataKey="month" stroke="#888888" fontSize={12} />
            <YAxis stroke="#888888" fontSize={12} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="requests" fill="#8884d8" name="Requests" />
            <Bar dataKey="successes" fill="#82ca9d" name="Successes" />
            <Bar dataKey="successRatePercent" fill="#06b6d4" name="Success Rate (%)" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
