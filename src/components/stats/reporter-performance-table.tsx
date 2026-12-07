"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";
import type { PerformanceStat } from "@/hooks/use-review-stats";

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);
  };

export function ReporterPerformanceTable({ stats }: { stats: PerformanceStat[] }) {
  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-gray-300 flex items-center gap-2">
          <Users className="text-purple-400" />
          Top Reporter Performance
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {stats.map((reporter, index) => (
            <div
              key={reporter.name}
              className="flex items-center justify-between p-4 bg-gray-700 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center">
                  <span className="text-purple-400 font-medium">#{index + 1}</span>
                </div>
                <div>
                  <div className="font-medium text-gray-300">{reporter.name}</div>
                  <div className="text-sm text-gray-400">{reporter.requests} requests</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-green-400">{reporter.successRate}%</div>
                <div className="text-sm text-gray-400">{formatCurrency(reporter.revenue)} total</div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
