"use client"

import { useCallback } from "react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { RequestHistory } from "@/components/request-history/request-history"
import { useAuth } from "@/libs/supabase/auth-context"
import { Loader2 } from "lucide-react"

export default function HistoryPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname();
  const region = pathname.split('/')[1];
  const { user, loading } = useAuth();

  // Get filter values from the URL, providing defaults
  const initialFilters = {
    searchTerm: searchParams.get("search") || "",
    reporterFilter: searchParams.get("reporter") || "all",
    profileFilter: searchParams.get("profile") || "all",
    statusFilter: searchParams.get("status") || "all",
  }

  const initialPagination = {
    currentPage: Number.parseInt(searchParams.get("page") || "1", 10),
    pageSize: Number.parseInt(searchParams.get("pageSize") || "25", 10),
  }

  // Define a callback function to update the URL when filters or pagination change
  const handleFiltersAndPaginationChange = useCallback(
    (updates: {
      search?: string
      reporter?: string
      profile?: string
      status?: string
      page?: number
      pageSize?: number
    }) => {
      const params = new URLSearchParams(searchParams.toString())

      // Update or remove each parameter based on its new value
      Object.entries(updates).forEach(([key, value]) => {
        if (value !== undefined) {
          // Use sensible defaults to avoid cluttering the URL
          if (
            (key === "page" && value === 1) ||
            (key === "pageSize" && value === 25) ||
            (typeof value === "string" && (value === "all" || value === ""))
          ) {
            params.delete(key)
          } else {
            params.set(key, value.toString())
          }
        }
      })

      // When a filter changes, reset to the first page for a better user experience
      const hasFilterUpdate = ["search", "reporter", "profile", "status"].some(key => key in updates);
      if (hasFilterUpdate && !("page" in updates)) {
        params.delete("page");
      }

      const newUrl = params.toString() ? `/${region}/history?${params.toString()}` : `/${region}/history`
      // Use router.replace to update the URL without adding to the browser history
      router.replace(newUrl, { scroll: false })
    },
    [router, searchParams, region],
  )

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
        <p className="ml-2">Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-9xl mx-auto">
      <RequestHistory
        initialFilters={initialFilters}
        initialPagination={initialPagination}
        onFiltersAndPaginationChange={handleFiltersAndPaginationChange}
        user={user}
      />
    </div>
  )
}
