"use client"

import { useState, useCallback, Suspense, lazy, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useGoogleProfiles } from "@/hooks/use-google-profiles"
import { useDebounce } from "@/hooks/use-debounce"
import { toast } from "@/components/ui/toast"
import { FaSpinner } from "react-icons/fa"

// Lazy load components for better code splitting
const ProfileStats = lazy(() =>
  import("@/components/google-profiles/profile-stats").then((mod) => ({
    default: mod.ProfileStats,
  })),
)
const ProfileFilters = lazy(() =>
  import("@/components/google-profiles/profile-filters").then((mod) => ({
    default: mod.ProfileFilters,
  })),
)
const ProfileAddForm = lazy(() =>
  import("@/components/google-profiles/profile-add-form").then((mod) => ({
    default: mod.ProfileAddForm,
  })),
)
const ProfileTable = lazy(() =>
  import("@/components/google-profiles/profile-table").then((mod) => ({
    default: mod.ProfileTable,
  })),
)
const ProfilePagination = lazy(() =>
  import("@/components/google-profiles/profile-pagination").then((mod) => ({
    default: mod.ProfilePagination,
  })),
)

// Loading component for Suspense fallbacks
function ComponentLoader() {
  return (
    <div className="flex justify-center items-center py-4">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-cyan-400"></div>
    </div>
  )
}

interface GoogleProfilesProps {
  initialSearchTerm?: string
  initialStatusFilter?: "all" | "active" | "inactive" | "suspended"
  initialVerificationFilter?: "all" | "verified" | "unverified"
  initialPage?: number
  initialProfileId?: string
  onFiltersChange?: (filters: {
    search?: string
    status?: string
    verification?: string
    page?: number
  }) => void
}

export function GoogleProfiles({
  initialSearchTerm = "",
  initialStatusFilter = "all",
  initialVerificationFilter = "all",
  initialPage = 1,
  initialProfileId,
  onFiltersChange,
}: GoogleProfilesProps) {
  // UI state
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set())
  const [isBulkUpdating, setIsBulkUpdating] = useState(false)
  // Filter and pagination state
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm)
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter)
  const [verificationFilter, setVerificationFilter] = useState(initialVerificationFilter)
  const [currentPage, setCurrentPage] = useState(initialPage)
  const debouncedSearchTerm = useDebounce(searchTerm, 300)

  const {
    profiles,
    allProfiles,
    filteredProfilesCount,
    loading,
    stats,
    addProfile,
    updateProfile,
    removeProfile,
    totalPages,
  } = useGoogleProfiles({
    searchTerm: debouncedSearchTerm,
    statusFilter,
    verificationFilter,
    currentPage,
    initialProfileId,
  })

  useEffect(() => {
    if (onFiltersChange) {
      onFiltersChange({
        search: debouncedSearchTerm || undefined,
        status: statusFilter,
        verification: verificationFilter,
        page: currentPage,
      })
    }
  }, [debouncedSearchTerm, statusFilter, verificationFilter, currentPage, onFiltersChange])

  const handleRemove = useCallback(
    async (id: string) => {
      setRemovingIds((prev) => new Set(prev).add(id))
      try {
        return await removeProfile(id)
      } finally {
        setRemovingIds((prev) => {
          const newSet = new Set(prev)
          newSet.delete(id)
          return newSet
        })
      }
    },
    [removeProfile],
  )

  const handleBulkUpdate = useCallback(async () => {
    const profilesToUpdate = allProfiles.filter((p) => profiles.some((pp) => pp.id === p.id))

    if (profilesToUpdate.length === 0) {
      toast({
        title: "No Profiles",
        description: "No profiles to update",
        variant: "destructive",
      })
      return
    }

    setIsBulkUpdating(true)
    let successCount = 0
    let errorCount = 0

    try {
      toast({
        title: "Bulk Update Started",
        description: `Updating ${profilesToUpdate.length} profiles...`,
      })

      const batchSize = 3
      for (let i = 0; i < profilesToUpdate.length; i += batchSize) {
        const batch = profilesToUpdate.slice(i, i + batchSize)

        await Promise.allSettled(
          batch.map(async (profile) => {
            try {
              const response = await fetch("/api/fetch-profile", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ profileUrl: profile.profileUrl }),
              })
              const result = await response.json()

              if (response.ok && result.success && result.profileData) {
                const fetchedData = result.profileData
                const updateData = {
                  name: fetchedData.name,
                  profileImage: fetchedData.profileImage,
                  isVerified: fetchedData.isVerified,
                  bio: fetchedData.bio,
                  location: fetchedData.location,
                  reviewCount: fetchedData.reviewCount,
                  photoCount: fetchedData.photoCount,
                  contributionLevel: fetchedData.contributionLevel || "",
                  category: fetchedData.category || "",
                  rating: fetchedData.rating || 0,
                  priceLevel: fetchedData.priceLevel || "",
                  phoneNumber: fetchedData.phoneNumber || "",
                  website: fetchedData.website || "",
                  hours: fetchedData.hours || "",
                  isUserProfile: fetchedData.isUserProfile || false,
                  reviewBreakdown: fetchedData.reviewBreakdown || {},
                  tags: profile.tags,
                  notes: profile.notes,
                  status: profile.status,
                }

                const success = await updateProfile(profile.id, updateData)
                if (success) {
                  successCount++
                } else {
                  errorCount++
                }
              } else {
                errorCount++
              }
            } catch (error) {
              console.error(`Error updating profile ${profile.name}:`, error)
              errorCount++
            }
          }),
        )

        if (i + batchSize < profilesToUpdate.length) {
          await new Promise((resolve) => setTimeout(resolve, 1000))
        }
      }

      toast({
        title: "Bulk Update Complete",
        description: `Successfully updated ${successCount} profiles. ${errorCount > 0 ? `${errorCount} failed.` : ""}`,
        variant: errorCount > 0 ? "destructive" : "default",
      })
    } catch (error) {
      console.error("Bulk update error:", error)
      toast({
        title: "Bulk Update Failed",
        description: "An error occurred during bulk update",
        variant: "destructive",
      })
    } finally {
      setIsBulkUpdating(false)
    }
  }, [allProfiles, profiles, updateProfile])

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-2xl text-cyan-400">Google Profiles</CardTitle>
            <CardDescription className="text-gray-300/70">
              Manage and track Google Maps contributor profiles
            </CardDescription>
          </div>
          {/* <div className="flex gap-2">
            <button
              onClick={handleBulkUpdate}
              disabled={isBulkUpdating || profiles.length === 0}
              className="bg-orange-600 hover:bg-orange-500 text-white border-orange-600"
            >
              {isBulkUpdating ? (
                <>
                  <FaSpinner className="w-4 h-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <FaSync className="w-4 h-4 mr-2" />
                  Update All ({profiles.length})
                </>
              )}
            </button>
          </div> */}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <Suspense fallback={<ComponentLoader />}>
          <ProfileAddForm profiles={allProfiles} onAdd={addProfile} />
        </Suspense>

        <Suspense fallback={<ComponentLoader />}>
          <ProfileStats stats={stats} />
        </Suspense>

        <Suspense fallback={<ComponentLoader />}>
          <ProfileFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            verificationFilter={verificationFilter}
            onVerificationFilterChange={setVerificationFilter}
          />
        </Suspense>

        {filteredProfilesCount > 0 && (
          <div className="text-sm text-gray-400">
            Showing {profiles.length} of {filteredProfilesCount} profiles
          </div>
        )}

        {isBulkUpdating && (
          <div className="bg-orange-500/20 border border-orange-500/30 rounded-lg p-4">
            <div className="flex items-center gap-2 text-orange-400">
              <FaSpinner className="animate-spin" />
              <span className="font-medium">Bulk Update in Progress</span>
            </div>
            <p className="text-sm text-gray-300 mt-1">
              Updating profiles with latest data from Google Maps. This may take a few minutes...
            </p>
          </div>
        )}

        <Suspense fallback={<ComponentLoader />}>
          <ProfileTable
            profiles={profiles}
            loading={loading}
            searchTerm={debouncedSearchTerm}
            statusFilter={statusFilter}
            verificationFilter={verificationFilter}
            onUpdate={updateProfile}
            onRemove={handleRemove}
            onAddToQueue={() => {}}
            removingIds={removingIds}
          />
        </Suspense>

        <Suspense fallback={<ComponentLoader />}>
          <ProfilePagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </Suspense>
      </CardContent>
    </Card>
  )
}
