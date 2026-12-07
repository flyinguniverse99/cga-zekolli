"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FaUser,
  FaCheckCircle,
  FaStar,
  FaCamera,
  FaChartLine,
} from "react-icons/fa";
import { formatNumber } from "@/libs/utils/profile-validation";

interface ProfileStatsProps {
  stats: {
    total: number;
    verified: number;
    active: number;
    totalReviews: number;
    totalPhotos: number;
    avgReviews: number;
  };
}

export function ProfileStats({ stats }: ProfileStatsProps) {
  if (stats.total === 0) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
            <FaUser className="text-cyan-400" />
            Total Profiles
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-cyan-400">{stats.total}</div>
        </CardContent>
      </Card>

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
            <FaCheckCircle className="text-green-400" />
            Verified
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-400">
            {stats.verified}
          </div>
          <div className="text-xs text-gray-500">
            {stats.total > 0
              ? Math.round((stats.verified / stats.total) * 100)
              : 0}
            %
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
            <FaUser className="text-blue-400" />
            Active
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-400">{stats.active}</div>
          <div className="text-xs text-gray-500">
            {stats.total > 0
              ? Math.round((stats.active / stats.total) * 100)
              : 0}
            %
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
            <FaStar className="text-yellow-400" />
            Total Reviews
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-yellow-400">
            {formatNumber(stats.totalReviews)}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
            <FaCamera className="text-purple-400" />
            Total Photos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-purple-400">
            {formatNumber(stats.totalPhotos)}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-gray-400 flex items-center gap-2">
            <FaChartLine className="text-orange-400" />
            Avg Reviews
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-orange-400">
            {stats.avgReviews}
          </div>
          <div className="text-xs text-gray-500">per profile</div>
        </CardContent>
      </Card>
    </div>
  );
}
