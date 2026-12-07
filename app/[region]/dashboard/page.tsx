"use client";
import { useQueueWithProfiles } from '@/hooks/use-queue-with-profiles';
import { useGoogleProfiles } from '@/hooks/use-google-profiles';
import { useReviewStats } from '@/hooks/use-review-stats';
import { PageHeader } from '@/components/page-header';
import { StatCard } from '@/components/dashboard/stat-card';
import { RemovalTrendsChart } from '@/components/dashboard/removal-trends-chart';
import { StatusBreakdownChart } from '@/components/dashboard/status-breakdown-chart';
import { RecentActivityFeed } from '@/components/dashboard/recent-activity-feed';
import { RecentProfiles } from '@/components/dashboard/recent-profiles';
import { FaGoogle, FaClock, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';

function OverviewStats() {
    const { stats: queueStats, loading: queueLoading } = useQueueWithProfiles();
    const { stats: profileStats, loading: profilesLoading } = useGoogleProfiles(null);

    if (queueLoading || profilesLoading) {
        return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => <div key={i} className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-5 h-24 animate-pulse" />)}
        </div>
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Total Profiles" value={profileStats.total} icon={FaGoogle} color="cyan" />
            <StatCard title="Queued Reviews" value={queueStats.total} icon={FaClock} color="purple" />
            <StatCard title="Successful Removals" value={queueStats.completed} icon={FaCheckCircle} color="green" />
            <StatCard title="Failed Removals" value={queueStats.failed} icon={FaExclamationCircle} color="red" />
        </div>
    );
}

export default function DashboardPage() {
    const { monthlyData, loading: statsLoading } = useReviewStats('1y');
    return (
        <div>
            <PageHeader
                title="Dashboard"
                description="A comprehensive overview of your review management activities."
            />
            <OverviewStats />
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <RemovalTrendsChart data={monthlyData} loading={statsLoading} />
                </div>
                <div>
                    <StatusBreakdownChart />
                </div>
            </div>
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
                <RecentActivityFeed />
                <RecentProfiles />
            </div>
        </div>
    );
}
