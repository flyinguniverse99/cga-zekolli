"use client";
import { useQueueWithProfiles } from '@/hooks/use-queue-with-profiles';

export function RecentActivityFeed() {
    const { queueItems, loading } = useQueueWithProfiles({}, { pageSize: 5 });

    if (loading) {
        return <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-5 mt-8">
            <h3 className="text-lg font-bold text-white mb-4">Recent Activity</h3>
            <div className="space-y-4">
                {[...Array(5)].map((_, i) => <div key={i} className="h-10 bg-gray-700/50 rounded animate-pulse" />)}
            </div>
        </div>
    }

    return (
        <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-5 mt-8">
            <h3 className="text-lg font-bold text-white mb-4">Recent Activity</h3>
            <div className="space-y-4">
                {queueItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between">
                        <div>
                            <p className="font-medium text-white">{item.reviewer}</p>
                            <p className="text-sm text-gray-400">
                                Added to <span className="font-semibold text-cyan-400">{item.profile?.name}</span>
                            </p>
                        </div>
                        <div className={`text-xs px-2 py-1 rounded-full ${
                            item.submissionStatus === 'completed' ? 'bg-green-500/20 text-green-300' : 
                            item.submissionStatus === 'submitted' ? 'bg-yellow-500/20 text-yellow-300' : 
                            'bg-gray-600 text-gray-300'
                        }`}>
                            {item.submissionStatus}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
