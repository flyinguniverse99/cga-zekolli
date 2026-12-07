"use client";

import { FaBuilding, FaCheck, FaClock, FaDollarSign, FaUser, FaCalendarAlt } from "react-icons/fa";
import type { IconType } from "react-icons";
import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { OverviewStats } from "@/hooks/use-review-stats";

interface StatCardProps {
  icon: IconType;
  title: string;
  value: ReactNode;
  description: string;
  colorClass: string;
}

const StatCard = ({ icon: Icon, title, value, description, colorClass }: StatCardProps) => (
  <Card className="bg-gray-800 border-gray-700">
    <CardHeader className="pb-2">
      <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
        <Icon className={colorClass} />
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent>
      <div className={`text-2xl font-bold ${colorClass}`}>{value}</div>
      <div className="text-xs text-gray-500">{description}</div>
    </CardContent>
  </Card>
);

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);
};

export const StatCards = ({ stats }: { stats: OverviewStats }) => {
  const cardData = [
    {
      icon: FaBuilding,
      title: "Total Requests",
      value: stats.total,
      description: `${stats.uniqueCompanies} companies`,
      colorClass: "text-cyan-400",
    },
    {
      icon: FaCheck,
      title: "Success Rate",
      value: `${stats.successRate}%`,
      description: `${stats.successful} completed`,
      colorClass: "text-green-400",
    },
    {
      icon: FaClock,
      title: "Pending",
      value: stats.pending,
      description: "awaiting review",
      colorClass: "text-yellow-400",
    },
    {
      icon: FaDollarSign,
      title: "Total Revenue",
      value: formatCurrency(stats.totalRevenue),
      description: `${formatCurrency(stats.avgPrice)} avg`,
      colorClass: "text-green-400",
    },
    {
      icon: FaUser,
      title: "Reporters",
      value: stats.uniqueReporters,
      description: "active users",
      colorClass: "text-purple-400",
    },
    {
      icon: FaCalendarAlt,
      title: "Avg Days",
      value: `${stats.avgDays}d`,
      description: "to completion",
      colorClass: "text-blue-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {cardData.map((card, index) => (
        <StatCard key={index} {...card} />
      ))}
    </div>
  );
};
