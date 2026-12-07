"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FaCheck, FaTimes, FaCalendarAlt, FaDollarSign, FaCoins } from "react-icons/fa"

interface RequestHistoryStatsProps {
  stats: {
    total: number;
    pending: number;
    completed: number;
    failed: number;
    totalValue: number;
    averageValue: number;
  }
}

export function RequestHistoryStats({ stats }: RequestHistoryStatsProps) {
  const StatCard = ({
    title,
    icon,
    value,
    colorClass,
  }: {
    title: string
    icon: React.ReactElement
    value: string | number
    colorClass: string
  }) => (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${colorClass}`}>{value}</div>
      </CardContent>
    </Card>
  )

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
      <StatCard
        title="Total Requests"
        icon={<FaCalendarAlt className="text-gray-400" />}
        value={stats.total}
        colorClass="text-gray-300"
      />
      <StatCard
        title="Pending"
        icon={<FaCalendarAlt className="text-yellow-400" />}
        value={stats.pending}
        colorClass="text-yellow-400"
      />
      <StatCard
        title="Completed"
        icon={<FaCheck className="text-green-400" />}
        value={stats.completed}
        colorClass="text-green-400"
      />
      <StatCard
        title="Failed"
        icon={<FaTimes className="text-red-400" />}
        value={stats.failed}
        colorClass="text-red-400"
      />
      <StatCard
        title="Total Value"
        icon={<FaDollarSign className="text-green-400" />}
        value={formatCurrency(stats.totalValue)}
        colorClass="text-green-400"
      />
      <StatCard
        title="Average Value"
        icon={<FaCoins className="text-blue-400" />}
        value={formatCurrency(stats.averageValue)}
        colorClass="text-blue-400"
      />
    </div>
  )
}
