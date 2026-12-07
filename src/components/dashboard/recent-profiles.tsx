"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useGoogleProfiles } from '@/hooks/use-google-profiles';
import { FaUserPlus } from 'react-icons/fa';

export function RecentProfiles() {
    const { profiles, loading } = useGoogleProfiles({ fetchAll: true, profilesPerPage: 5 });
    const pathname = usePathname();
    const region = pathname.split('/')[1] || 'de';

    if (loading) {
        return <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-5 mt-8">
            <h3 className="text-lg font-bold text-white mb-4">Recent Profiles</h3>
            <div className="space-y-4">
                {[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-gray-700/50 rounded animate-pulse" />)}
            </div>
        </div>
    }

    return (
        <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-5 mt-8">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-white">Recent Profiles</h3>
                <Link href={`/${region}/profiles`} className="text-sm text-cyan-400 hover:underline">View All</Link>
            </div>
            <div className="space-y-3">
                {profiles.slice(0, 5).map(profile => (
                    <div key={profile.id} className="flex items-center gap-3">
                        <img src={profile.profileImage} alt={profile.name} className="w-10 h-10 rounded-full object-cover" />
                        <div>
                            <p className="font-semibold text-white">{profile.name}</p>
                            <p className="text-xs text-gray-400">{profile.location}</p>
                        </div>
                    </div>
                ))}
                {profiles.length === 0 && (
                    <div className="text-center py-4">
                        <FaUserPlus className="mx-auto text-gray-500 text-3xl mb-2" />
                        <p className="text-gray-400">No profiles added yet.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
