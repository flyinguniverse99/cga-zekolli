"use client";

import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DailyDatum } from "@/hooks/use-review-stats";

export function DailyTrendsChart({ data }: { data: DailyDatum[] }) {
  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader><CardTitle>Daily Submissions</CardTitle></CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
            <XAxis dataKey="date" tick={{ fill: "rgba(226,232,240,0.7)" }} />
            <YAxis tick={{ fill: "rgba(226,232,240,0.7)" }} />
            <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151" }} />
            <Legend />
            <Bar dataKey="submitted" name="Submitted" fill="#60efff" />
            <Line type="monotone" dataKey="completed" name="Completed" stroke="#10b981" />
            <Line type="monotone" dataKey="failed" name="Failed" stroke="#ef4444" />
          </ComposedChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
