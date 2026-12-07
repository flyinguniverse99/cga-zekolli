"use client"

import { useState, useCallback, Suspense, lazy, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useDebounce } from "@/hooks/use-debounce"
import { useQueueWithProfiles, type QueueItem, type QueueItemWithProfile } from "@/hooks/use-queue-with-profiles"
import { useUsers } from "@/hooks/use-users"
import { useGoogleProfiles } from "@/hooks/use-google-profiles"
import { toast } from "@/components/ui/toast"
import type { User } from "@/types/user"

const QueueListStats = lazy(() =>
  import("@/components/queue-list/queue-list-stats-enhanced").then((mod) => ({
    default: mod.QueueListStatsEnhanced,
  })),
)
const QueueListFilters = lazy(() =>
  import("@/components/queue-list/queue-list-filters-enhanced").then((mod) => ({
    default: mod.QueueListFiltersEnhanced,
  })),
)
const QueueAddForm = lazy(() =>
  import("@/components/queue-list/simplified-queue-add-form").then((mod) => ({
    default: mod.SimplifiedQueueAddForm,
  })),
)
const QueueListTable = lazy(() =>
  import("@/components/queue-list/queue-list-table-enhanced").then((mod) => ({
    default: mod.QueueListTableEnhanced,
  })),
)
const QueuePagination = lazy(() =>
  import("@/components/queue-list/queue-pagination").then((mod) => ({
    default: mod.QueuePagination,
  })),
)

function ComponentLoader() {
  return (
    <div className="flex justify-center items-center py-4">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-cyan-400"></div>
    </div>
  )
}

interface QueueListProps {
  onInitiateRemoval: (item: QueueItemWithProfile) => void
  onSwitchToHistory?: () => void
  initialFilters?: {
    searchTerm?: string
    reporterFilter?: string
    profileFilter?: string
    submissionFilter?: string
    dateFilter?: Date | null
    ownerResponseOnly?: boolean
    sortOrder?: "newest" | "oldest"
  }
  initialPagination?: {
    currentPage?: number
    pageSize?: number
  }
  onFiltersAndPaginationChange?: (updates: {
    search?: string
    reporter?: string
    profile?: string
    status?: string
    page?: number
    pageSize?: number
    date?: Date | null
    ownerResponse?: boolean
    sort?: "newest" | "oldest"
  }) => void
  user: User | null
  region: string
}

export function QueueList({
  onInitiateRemoval,
  onSwitchToHistory,
  initialFilters,
  initialPagination,
  onFiltersAndPaginationChange,
  user,
  region,
}: QueueListProps) {
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set())
  const [bulkRemoving, setBulkRemoving] = useState(false)
  const [reporter, setReporter] = useState<string>("")
  const [selectedProfile, setSelectedProfile] = useState<string>("")

  const {
    queueItems,
    allQueueItems,
    profiles: availableProfiles,
    loading,
    searchTerm,
    setSearchTerm,
    reporterFilter,
    setReporterFilter,
    profileFilter,
    setProfileFilter,
    submissionFilter,
    setSubmissionFilter,
    dateFilter,
    setDateFilter,
    ownerResponseOnly,
    setOwnerResponseOnly,
    sortOrder,
    setSortOrder,
    pagination,
    handlePageChange,
    handlePageSizeChange,
    uniqueReporters,
    stats,
    addToQueue,
    bulkAddToQueue,
    removeFromQueue,
    bulkRemoveFromQueue,
    updateQueueItem,
  } = useQueueWithProfiles(initialFilters, initialPagination)

  const { users } = useUsers({ enabled: user?.role === "admin" })
  const { profiles: allProfiles, loading: profilesLoading } = useGoogleProfiles({ fetchAll: true })

  const debouncedSearchTerm = useDebounce(searchTerm, 300)

  useEffect(() => {
    onFiltersAndPaginationChange?.({ search: debouncedSearchTerm })
  }, [debouncedSearchTerm, onFiltersAndPaginationChange])

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchTerm(value)
    },
    [setSearchTerm],
  )

  const handleReporterFilterChange = useCallback(
    (value: string) => {
      setReporterFilter(value)
      onFiltersAndPaginationChange?.({ reporter: value })
    },
    [setReporterFilter, onFiltersAndPaginationChange],
  )

  const handleProfileFilterChange = useCallback(
    (value: string) => {
      setProfileFilter(value)
      onFiltersAndPaginationChange?.({ profile: value })
    },
    [setProfileFilter, onFiltersAndPaginationChange],
  )

  const handleSubmissionFilterChange = useCallback(
    (value: string) => {
      setSubmissionFilter(value)
      onFiltersAndPaginationChange?.({ status: value })
    },
    [setSubmissionFilter, onFiltersAndPaginationChange],
  )

  const handleDateFilterChange = useCallback(
    (date: Date | null) => {
      setDateFilter(date)
      onFiltersAndPaginationChange?.({ date })
    },
    [setDateFilter, onFiltersAndPaginationChange],
  )

  const handleOwnerResponseFilterChange = useCallback(
    (value: boolean) => {
      setOwnerResponseOnly(value)
      onFiltersAndPaginationChange?.({ ownerResponse: value })
    },
    [setOwnerResponseOnly, onFiltersAndPaginationChange],
  )

  const handleSortOrderChange = useCallback(
    (value: "newest" | "oldest") => {
      setSortOrder(value)
      onFiltersAndPaginationChange?.({ sort: value })
    },
    [setSortOrder, onFiltersAndPaginationChange],
  )

  const handleClearFilters = useCallback(() => {
    setSearchTerm("")
    setReporterFilter("all")
    setProfileFilter("all")
    setSubmissionFilter("all")
    setDateFilter(null)
    setOwnerResponseOnly(false)
    setSortOrder("newest")
    onFiltersAndPaginationChange?.({
      search: "",
      reporter: "all",
      profile: "all",
      status: "all",
      date: null,
      ownerResponse: false,
      sort: "newest",
    })
  }, [
    setSearchTerm,
    setReporterFilter,
    setProfileFilter,
    setSubmissionFilter,
    setDateFilter,
    setOwnerResponseOnly,
    setSortOrder,
    onFiltersAndPaginationChange,
  ])

  const handlePageChangeWithUrl = useCallback(
    (page: number) => {
      handlePageChange(page)
      onFiltersAndPaginationChange?.({ page })
    },
    [handlePageChange, onFiltersAndPaginationChange],
  )

  const handlePageSizeChangeWithUrl = useCallback(
    (pageSize: number) => {
      handlePageSizeChange(pageSize)
      onFiltersAndPaginationChange?.({ pageSize, page: 1 })
    },
    [handlePageSizeChange, onFiltersAndPaginationChange],
  )

  const handleRemove = useCallback(
    async (id: string) => {
      setRemovingIds((prev) => new Set(prev).add(id))
      try {
        await removeFromQueue(id)
      } finally {
        setRemovingIds((prev) => {
          const newSet = new Set(prev)
          newSet.delete(id)
          return newSet
        })
      }
    },
    [removeFromQueue],
  )

  const handleBulkRemove = useCallback(async () => {
    const count = stats.total
    if (count === 0) return
    if (!window.confirm(`Are you sure you want to delete ${count} item${count === 1 ? "" : "s"}?`)) return
    setBulkRemoving(true)
    try {
      await bulkRemoveFromQueue()
    } finally {
      setBulkRemoving(false)
    }
  }, [stats.total, bulkRemoveFromQueue])

  const handleUpdate = useCallback(
    async (id: string, updates: Partial<QueueItem>) => {
      await updateQueueItem(id, updates)
      return true
    },
    [updateQueueItem],
  )

  const handleInitiateRemoval = (item: QueueItemWithProfile) => {
    onInitiateRemoval(item)
  }

  const handleViewRequest = useCallback(
    (requestId: string) => {
      if (onSwitchToHistory) {
        onSwitchToHistory()
        localStorage.setItem("highlightRequestId", requestId)
      }
    },
    [onSwitchToHistory],
  )

  const handleImport = async (profileId: string, reviews: any[], price: number, reporterEmail: string) => {
    await bulkAddToQueue(reviews, reporterEmail, profileId, price)
  }

  const handleRefreshResponseStatus = async (id: string) => {
    const item = allQueueItems.find((q) => q.id === id)
    if (!item) return

    try {
      const response = await fetch(`/api/fetch-review?url=${encodeURIComponent(item.reviewLink)}`)
      if (response.ok) {
        const data = await response.json()
        await updateQueueItem(id, {
          hasOwnerResponse: data.reviewData.hasOwnerResponse,
        })
        toast({
          title: "Status Updated",
          description: "Owner response status has been refreshed.",
        })
      } else {
        throw new Error("Failed to fetch review status")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to refresh owner response status.",
        variant: "destructive",
      })
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-2xl text-cyan-400">
                {region === "au" ? "Australian" : "German"} Review Queue
              </CardTitle>
              <CardDescription className="text-gray-300/70">
                Manage your Google review removal queue for {region === "au" ? "Australian" : "German"}
                businesses. Add reviews, track their status, and initiate takedown requests using ACL and defamation law
                templates.
              </CardDescription>
            </div>

          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {user?.role === "admin" && (
            <Suspense fallback={<ComponentLoader />}>
              <QueueAddForm
                users={users}
                profiles={availableProfiles}
                queueItems={allQueueItems}
                onAdd={addToQueue}
                onBulkAdd={bulkAddToQueue}
                reporter={reporter}
                setReporter={setReporter}
                selectedProfile={selectedProfile}
                setSelectedProfile={setSelectedProfile}
              />
            </Suspense>
          )}
          <Suspense fallback={<ComponentLoader />}>
            <QueueListStats stats={stats} />
          </Suspense>
          <Suspense fallback={<ComponentLoader />}>
            <QueueListFilters
              searchTerm={searchTerm}
              onSearchChange={handleSearchChange}
              reporterFilter={reporterFilter}
              onReporterFilterChange={handleReporterFilterChange}
              profileFilter={profileFilter}
              onProfileFilterChange={handleProfileFilterChange}
              submissionFilter={submissionFilter}
              onSubmissionFilterChange={handleSubmissionFilterChange}
              dateFilter={dateFilter}
              onDateFilterChange={handleDateFilterChange}
              pageSize={pagination.itemsPerPage}
              onPageSizeChange={handlePageSizeChangeWithUrl}
              uniqueReporters={uniqueReporters}
              availableProfiles={availableProfiles}
              sortOrder={sortOrder}
              onSortOrderChange={handleSortOrderChange}
              ownerResponseOnly={ownerResponseOnly}
              onOwnerResponseOnlyChange={handleOwnerResponseFilterChange}
            />
          </Suspense>
          <div className="mb-4 flex justify-between items-center text-sm text-gray-400">
            <div>
              Showing {queueItems.length > 0 ? (pagination.currentPage - 1) * pagination.itemsPerPage + 1 : 0} to{" "}
              {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} of{" "}
              {pagination.totalItems} results
            </div>
          </div>
          <Suspense fallback={<ComponentLoader />}>
            <QueueListTable
              queueItems={queueItems}
              loading={loading}
              searchTerm={debouncedSearchTerm}
              reporterFilter={reporterFilter}
              profileFilter={profileFilter}
              submissionFilter={submissionFilter}
              onInitiateRemoval={handleInitiateRemoval}
              onRemove={handleRemove}
              onUpdate={handleUpdate}
              onViewRequest={handleViewRequest}
              removingIds={removingIds}
              onClearFilters={handleClearFilters}
              onRefreshResponseStatus={handleRefreshResponseStatus}
              userRole={user?.role}
            />
          </Suspense>
          <Suspense fallback={<ComponentLoader />}>
            <QueuePagination
              pagination={pagination}
              onPageChange={handlePageChangeWithUrl}
              totalItems={pagination.totalItems}
            />
          </Suspense>
        </CardContent>
      </Card>
    </>
  )
}
