"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FaBuilding, FaCheck, FaClock, FaDollarSign, FaUser, FaCalendarAlt } from "react-icons/fa";
import type { IconType } from "react-icons";
import type { ReactNode } from "react";
import type { OverviewStats } from "@/hooks/use-review-stats";

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
};

interface StatCardProps {
  icon: IconType;
  title: string;
  value: ReactNode;
  description: string;
  color?: string;
}

const StatCard = ({ icon: Icon, title, value, description, color = "text-cyan-400" }: StatCardProps) => (
    <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">{title}</CardTitle>
            <Icon className={`h-4 w-4 ${color}`} />
        </CardHeader>
        <CardContent>
            <div className={`text-2xl font-bold ${color}`}>{value}</div>
            <p className="text-xs text-gray-500">{description}</p>
        </CardContent>
    </Card>
);

export function StatsCardGrid({ stats }: { stats: OverviewStats }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      <StatCard icon={FaBuilding} title="Total Requests" value={stats.total} description={`${stats.uniqueCompanies} companies`} />
      <StatCard icon={FaCheck} title="Success Rate" value={`${stats.successRate}%`} description={`${stats.successful} successful`} color="text-green-400" />
      <StatCard icon={FaClock} title="Pending" value={stats.pending} description="awaiting review" color="text-yellow-400" />
      <StatCard icon={FaDollarSign} title="Total Revenue" value={formatCurrency(stats.totalRevenue)} description={`${formatCurrency(stats.avgPrice)} avg`} color="text-green-400" />
      <StatCard icon={FaUser} title="Reporters" value={stats.uniqueReporters} description="active users" color="text-purple-400" />
      <StatCard icon={FaCalendarAlt} title="Avg Days" value={`${stats.avgDays}d`} description="to completion" color="text-blue-400" />
    </div>
  );
}
