"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FaList,
  FaDollarSign,
  FaUsers,
  FaChartLine,
  FaUserCheck,
  FaUserTimes,
  FaClock,
  FaPaperPlane,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";
import { formatPrice } from "@/libs/utils/queue-validation";

interface QueueListStatsEnhancedProps {
  stats: {
    total: number;
    totalValue: number;
    avgPrice: number;
    uniqueReporters: number;
    withProfiles: number;
    withoutProfiles: number;
    pending: number;
    submitted: number;
    completed: number;
    failed: number;
  };
}

export function QueueListStatsEnhanced({ stats }: QueueListStatsEnhancedProps) {
  if (stats.total === 0) return null;

  return (
    <div className="space-y-4">
      {/* Main Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
              <FaList className="text-cyan-400" />
              Total Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-cyan-400">
              {stats.total}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
              <FaDollarSign className="text-green-400" />
              Total Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">
              {formatPrice(stats.totalValue)}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
              <FaChartLine className="text-blue-400" />
              Avg Price
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-400">
              {formatPrice(stats.avgPrice)}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
              <FaUsers className="text-purple-400" />
              Reporters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-400">
              {stats.uniqueReporters}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Submission Status Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
              <FaClock className="text-yellow-400" />
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-400">
              {stats.pending}
            </div>
            <div className="text-xs text-gray-500">
              {stats.total > 0
                ? Math.round((stats.pending / stats.total) * 100)
                : 0}
              %
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
              <FaPaperPlane className="text-blue-400" />
              Submitted
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-400">
              {stats.submitted}
            </div>
            <div className="text-xs text-gray-500">
              {stats.total > 0
                ? Math.round((stats.submitted / stats.total) * 100)
                : 0}
              %
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
              <FaCheckCircle className="text-green-400" />
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">
              {stats.completed}
            </div>
            <div className="text-xs text-gray-500">
              {stats.total > 0
                ? Math.round((stats.completed / stats.total) * 100)
                : 0}
              %
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
              <FaTimesCircle className="text-red-400" />
              Failed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-400">
              {stats.failed}
            </div>
            <div className="text-xs text-gray-500">
              {stats.total > 0
                ? Math.round((stats.failed / stats.total) * 100)
                : 0}
              %
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Profile Stats Row */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
              <FaUserCheck className="text-green-400" />
              With Profiles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">
              {stats.withProfiles}
            </div>
            <div className="text-xs text-gray-500">
              {stats.total > 0
                ? Math.round((stats.withProfiles / stats.total) * 100)
                : 0}
              %
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
              <FaUserTimes className="text-orange-400" />
              No Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-400">
              {stats.withoutProfiles}
            </div>
            <div className="text-xs text-gray-500">
              {stats.total > 0
                ? Math.round((stats.withoutProfiles / stats.total) * 100)
                : 0}
              %
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
