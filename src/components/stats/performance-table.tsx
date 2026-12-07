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

export function PerformanceTable({ title, data }: { title: string; data: PerformanceStat[] }) {
  return (
    <Card className="bg-gray-800 border-gray-700">
        <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
        <CardContent>
            <div className="space-y-3">
                {data.slice(0, 5).map(item => (
                    <div key={item.name} className="flex justify-between items-center p-3 bg-gray-700/50 rounded-lg">
                        <span className="font-medium text-gray-300">{item.name}</span>
                        <div className="flex items-center space-x-4">
                            <div className="text-right">
                                <span className="font-bold text-green-400">{item.successes}</span>
                                <p className="text-xs text-gray-400">Successful</p>
                            </div>
                            <div className="text-right">
                                <span className="font-bold text-cyan-400">{formatCurrency(item.avgPrice)}</span>
                                <p className="text-xs text-gray-400">Avg Revenue</p>
                            </div>
                            <div className="text-right">
                                <span className="font-bold text-green-400">{item.successRate}%</span>
                                <p className="text-xs text-gray-400">{item.requests} reqs</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </CardContent>
    </Card>
  );
}
