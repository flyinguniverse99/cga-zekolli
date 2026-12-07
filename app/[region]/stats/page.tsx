"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ReviewStatistics } from "@/components/stats/review-statistics";

export default function StatsPage() {
  return (
    <div className="max-w-7xl mx-auto">
      <Card className="bg-gray-800 border border-gray-700">
        <CardHeader>
          <CardTitle className="text-2xl text-cyan-400">Statistics</CardTitle>
          <CardDescription className="text-gray-300">
            Analytics and performance metrics for your review removal campaigns.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ReviewStatistics />
        </CardContent>
      </Card>
    </div>
  );
}
