"use client";

import type React from "react";
import { DollarSign, TrendingUp, TrendingDown, List } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ElementType;
  gradient: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, icon: Icon, gradient }) => (
  <div className={`relative overflow-hidden rounded-xl p-6 ${gradient}`}>
    <div className="absolute -bottom-4 -right-4 h-24 w-24 opacity-20">
      <Icon className="h-full w-full text-white" />
    </div>
    <div className="relative">
      <p className="mb-1 text-sm text-slate-300">{title}</p>
      <p className="mb-2 text-4xl font-bold text-white">{value}</p>
      <p className="text-xs text-slate-200">{subtitle}</p>
    </div>
  </div>
);

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
};

export const StatsCards = ({ stats }: { stats: any }) => {
  if (!stats) {
    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-40 animate-pulse rounded-xl bg-slate-800/50" />
            ))}
        </div>
    );
  }

  const statCardsData: StatCardProps[] = [
    {
      title: "Total Revenue",
      value: formatCurrency(stats.all.totalAmount),
      subtitle: `from ${stats.all.total} invoices`,
      icon: DollarSign,
      gradient: "from-blue-500/20 to-cyan-500/20",
    },
    {
      title: "Paid Invoices",
      value: formatCurrency(stats.all.paidAmount),
      subtitle: `${stats.all.paid} invoices paid`,
      icon: TrendingUp,
      gradient: "from-green-500/20 to-teal-500/20",
    },
    {
      title: "Unpaid Invoices",
      value: formatCurrency(stats.all.unpaidAmount),
      subtitle: `${stats.all.unpaid} invoices pending`,
      icon: TrendingDown,
      gradient: "from-amber-500/20 to-orange-500/20",
    },
    {
      title: "Visible on Page",
      value: formatCurrency(stats.paginated.totalAmount),
      subtitle: `${stats.paginated.total} invoices on this page`,
      icon: List,
      gradient: "from-emerald-500/20 to-green-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {statCardsData.map((card, index) => (
        <StatCard key={index} {...card} />
      ))}
    </div>
  );
};
