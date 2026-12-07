"use client"

import { useCallback, useState, useEffect } from "react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { QueueList } from "@/components/queue-list/queue-list"
import type { QueueItemWithProfile } from "@/hooks/use-queue-with-profiles"
import { PageHeader } from "@/components/page-header"
import { useAuth } from "@/libs/supabase/auth-context"

interface QueuePageProps {
  params: Promise<{ region: string }>
}

export default function QueuePage({ params }: QueuePageProps) {
  const [region, setRegion] = useState<string>("")
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const { user } = useAuth()

  // Extract region from params
  useEffect(() => {
    params.then(({ region }) => {
      setRegion(region)
    })
  }, [params])

  // Get filter values from URL
  const searchTerm = searchParams.get("search") || ""
  const reporterFilter = searchParams.get("reporter") || "all"
  const profileFilter = searchParams.get("profile") || "all"
  const submissionFilter = searchParams.get("status") || "all"
  const dateFilter = searchParams.get("date") ? new Date(searchParams.get("date") as string) : null
  const currentPage = Number.parseInt(searchParams.get("page") || "1", 10)
  const pageSize = Number.parseInt(searchParams.get("pageSize") || "25", 10)
  const ownerResponseOnly = searchParams.get("ownerResponse") === "true"
  const sortOrder = searchParams.get("sort") === "oldest" ? "oldest" : "newest"

  const handleInitiateRemoval = useCallback(
    (item: QueueItemWithProfile) => {
      if (!region) return

      const reviewTextToStore = item.reviewText || ""
      sessionStorage.setItem("reviewTextForForm", reviewTextToStore)

      const params = new URLSearchParams()
      params.set("reviewLink", item.reviewLink)
      params.set("price", item.price.toString())
      params.set("reporter", item.reporter)
      params.set("reviewer", item.reviewer || "")
      params.set("companyName", item.profile?.name || "")
      params.set("profileId", item.profileId || "")
      params.set("source", "queue")

      router.push(`/${region}/form?${params.toString()}`)
    },
    [router, region],
  )

  const handleSwitchToHistory = useCallback(() => {
    if (!region) return
    router.push(`/${region}/history`)
  }, [router, region])

  const updateFiltersAndPagination = useCallback(
    (updates: {
      search?: string
      reporter?: string
      profile?: string
      status?: string
      date?: Date | null
      page?: number
      pageSize?: number
      ownerResponse?: boolean
      sort?: "newest" | "oldest"
    }) => {
      if (!region) return

      const params = new URLSearchParams(searchParams.toString())

      Object.entries(updates).forEach(([key, value]) => {
        if (value === undefined || value === null) {
          params.delete(key)
        } else {
          if (
            (key === "page" && value === 1) ||
            (key === "pageSize" && value === 25) ||
            (typeof value === "string" && (value === "all" || value === "")) ||
            (key === "ownerResponse" && value === false) ||
            (key === "sort" && value === "newest")
          ) {
            params.delete(key)
          } else {
            params.set(key, value.toString())
          }
        }
      })

      if (!("page" in updates) && Object.keys(updates).some((k) => k !== "page" && k !== "pageSize")) {
        params.delete("page")
      }

      const newUrl = params.toString() ? `/${region}/queue?${params.toString()}` : `/${region}/queue`
      router.replace(newUrl, { scroll: false })
    },
    [router, searchParams, region],
  )

  // Don't render until we have the region
  if (!region) {
    return (
      <div className="max-w-9xl mx-auto">
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-9xl mx-auto">
      <PageHeader
        title="Review Queue"
        description="Manage and process all pending Google reviews that require action."
      />
      <QueueList
        onInitiateRemoval={handleInitiateRemoval}
        onSwitchToHistory={handleSwitchToHistory}
        initialFilters={{
          searchTerm,
          reporterFilter,
          profileFilter,
          submissionFilter,
          dateFilter,
          ownerResponseOnly,
          sortOrder,
        }}
        initialPagination={{
          currentPage,
          pageSize,
        }}
        onFiltersAndPaginationChange={updateFiltersAndPagination}
        user={user}
        region={region}
      />
    </div>
  )
}
