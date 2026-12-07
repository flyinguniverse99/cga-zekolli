"use client";

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { DailyContactDatum } from "@/hooks/use-review-stats";

interface DailyContactTrendsChartProps {
  data: DailyContactDatum[];
  contacts: string[];
}

const COLORS = ["#60a5fa", "#34d399", "#f472b6", "#f59e0b", "#a78bfa"];

export function DailyContactTrendsChart({ data, contacts }: DailyContactTrendsChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle>Daily Requests by Contact</CardTitle>
          <CardDescription>No data available.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle>Daily Requests by Contact</CardTitle>
        <CardDescription>Daily count of removal requests per contact.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
            <XAxis dataKey="date" tick={{ fill: "rgba(226,232,240,0.7)" }} />
            <YAxis tick={{ fill: "rgba(226,232,240,0.7)" }} />
            <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151" }} />
            <Legend />
            {contacts.map((contact, index) => (
              <Bar key={contact} dataKey={contact} stackId="a" fill={COLORS[index % COLORS.length]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
