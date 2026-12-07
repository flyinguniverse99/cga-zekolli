"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FaPercentage } from "react-icons/fa";
import type { OverviewStats } from "@/hooks/use-review-stats";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name?: string | number; value?: number | string }>;
}

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
    if (active && payload && payload.length) {
      const { name, value } = payload[0];
      return (
        <div className="p-2 bg-slate-800 border border-slate-700 rounded-md shadow-lg">
          <p className="text-slate-300">{`${name}: ${value}`}</p>
        </div>
      );
    }
  
    return null;
  };

export function StatusDistributionChart({
  stats,
}: {
  stats: Pick<OverviewStats, "successful" | "pending" | "failed">;
}) {
  const statusData = [
    { name: "Completed", value: stats.successful, color: "#10b981" },
    { name: "Pending", value: stats.pending, color: "#f59e0b" },
    { name: "Failed", value: stats.failed, color: "#ef4444" },
  ].filter((item) => item.value > 0);

  return (
    <Card className="bg-slate-800/30 border-slate-700/50">
      <CardHeader>
        <CardTitle className="text-slate-100 flex items-center gap-2">
          <FaPercentage className="text-cyan-400" />
          Status Distribution
        </CardTitle>
        <CardDescription>Breakdown of review removal request statuses.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={statusData}
              cx="50%"
              cy="50%"
              outerRadius={100}
              dataKey="value"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {statusData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
