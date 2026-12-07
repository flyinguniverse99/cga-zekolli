import { Search } from "lucide-react"
import { ProfileRowEnhanced } from "./profile-row-enhanced"
import type { GoogleProfile } from "@/hooks/use-google-profiles"

interface ProfileTableProps {
  profiles: GoogleProfile[]
  loading: boolean
  searchTerm: string
  statusFilter: string
  verificationFilter: string
  onUpdate: (id: string, updates: Partial<GoogleProfile>) => Promise<boolean>
  onRemove: (id: string) => Promise<boolean>
  onAddToQueue: (profileId: string, profileName: string) => void
  removingIds: Set<string>
}

export function ProfileTable({
  profiles,
  loading,
  searchTerm,
  statusFilter,
  verificationFilter,
  onUpdate,
  onRemove,
  onAddToQueue,
  removingIds,
}: ProfileTableProps) {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
        <span className="ml-2 text-gray-300">Loading profiles...</span>
      </div>
    )
  }

  if (profiles.length === 0) {
    const hasFilters = searchTerm || statusFilter !== "all" || verificationFilter !== "all"

    return (
      <div className="text-center py-12 text-gray-400 border border-dashed border-gray-700 rounded-lg">
        <div className="mb-4 text-cyan-400">
          <Search className="h-16 w-16 mx-auto" />
        </div>
        <h3 className="text-xl font-medium text-gray-300 mb-2">No profiles found</h3>
        <p className="text-gray-500 max-w-md mx-auto">
          {hasFilters
            ? "Try adjusting your search or filter settings to see more profiles."
            : "Add your first Google profile to get started."}
        </p>
      </div>
    )
  }

  return (
    <div className="border border-gray-700 rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1600px] relative">
          <thead className="bg-gray-800">
            <tr>
              <th className="px-4 py-3 text-left text-gray-300 text-sm font-medium">Profile</th>
              <th className="px-4 py-3 text-left text-gray-300 text-sm font-medium">Client Email</th>
              <th className="px-4 py-3 text-left text-gray-300 text-sm font-medium">Whatsup</th>
              <th className="px-4 py-3 text-left text-gray-300 text-sm font-medium">Type</th>
              <th className="px-4 py-3 text-left text-gray-300 text-sm font-medium">Rating</th>
              <th className="px-4 py-3 text-center text-gray-300 text-sm font-medium">Reviews</th>
              <th className="px-4 py-3 text-center text-gray-300 text-sm font-medium">Photos</th>
              <th className="px-4 py-3 text-left text-gray-300 text-sm font-medium">Contact</th>
              <th className="px-4 py-3 text-left text-gray-300 text-sm font-medium">Status</th>
              <th className="px-4 py-3 text-left text-gray-300 text-sm font-medium">Tags</th>
              <th className="px-4 py-3 text-left text-gray-300 text-sm font-medium">Notes</th>
              <th className="px-4 py-3 text-left text-gray-300 text-sm font-medium">Updated</th>
              <th className="px-4 py-3 text-right text-gray-300 text-sm font-medium sticky right-0 bg-gray-800">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {profiles.map((profile) => (
              <ProfileRowEnhanced
                key={profile.id}
                profile={profile}
                onUpdate={onUpdate}
                onRemove={onRemove}
                onAddToQueue={onAddToQueue}
                isRemoving={removingIds.has(profile.id)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
