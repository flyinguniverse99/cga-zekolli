"use client"

import { useState, useEffect, useCallback } from "react"
import { toast } from "@/components/ui/toast";
import {
  addQueueItemToSupabase,
  getQueueItemsFromSupabase,
  removeQueueItemFromSupabase,
} from "@/libs/supabase/data"
import { useSupabase } from "@/libs/supabase/SupabaseProvider"

export interface QueueItem {
  id: string
  reviewLink: string
  addedAt: string
  price: number
  reporter: string
  profileId?: string // Add this field
}

export function useQueueList() {
  const { db } = useSupabase()
  const [queueItems, setQueueItems] = useState<QueueItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [reporterFilter, setReporterFilter] = useState<string>("all")

  const fetchQueue = useCallback(async () => {
    setLoading(true)
    try {
      const items = await getQueueItemsFromSupabase(db)
      setQueueItems(
        items.map((i) => ({
          id: i.id!,
          reviewLink: i.reviewLink,
          addedAt: i.addedAt,
          price: i.price,
          reporter: i.reporter,
          profileId: i.profileId,
        })),
      )
    } catch (err) {
      console.error("Error fetching queue items:", err)
      toast({
        title: "Error",
        description: "Failed to load queue",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [db])

  const addToQueue = useCallback(
    async (reviewLink: string, price: number, reporterEmail: string, profileId?: string) => {
      try {
        const id = await addQueueItemToSupabase(db, reviewLink, price, reporterEmail, profileId)
        setQueueItems((prev) => [
          ...prev,
          {
            id,
            reviewLink,
            addedAt: new Date().toISOString(),
            price,
            reporter: reporterEmail,
            profileId,
          },
        ])
        toast({
          title: "Added to Queue",
          description: "Review link has been added",
        })
        return true
      } catch (err) {
        console.error(err)
        toast({
          title: "Error",
          description: "Could not add to queue",
          variant: "destructive",
        })
        return false
      }
    },
    [db],
  )

  const removeFromQueue = useCallback(async (id: string) => {
    try {
      await removeQueueItemFromSupabase(db, id)
      setQueueItems((prev) => prev.filter((item) => item.id !== id))
      toast({ title: "Removed from Queue", description: "Item removed" })
      return true
    } catch (err) {
      console.error(err)
      toast({
        title: "Error",
        description: "Could not remove item",
        variant: "destructive",
      })
      return false
    }
  }, [db])

  // Filter items based on search and reporter filter
  const filteredItems = queueItems.filter((item) => {
    const matchesSearch = searchTerm
      ? item.reviewLink.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.reporter.toLowerCase().includes(searchTerm.toLowerCase())
      : true

    const matchesReporter = reporterFilter === "all" || item.reporter === reporterFilter

    return matchesSearch && matchesReporter
  })

  // Get unique reporters for filter
  const uniqueReporters = Array.from(new Set(queueItems.map((item) => item.reporter).filter(Boolean)))

  // Calculate statistics
  const stats = {
    total: filteredItems.length,
    totalValue: filteredItems.reduce((sum, item) => sum + item.price, 0),
    avgPrice:
      filteredItems.length > 0 ? filteredItems.reduce((sum, item) => sum + item.price, 0) / filteredItems.length : 0,
    uniqueReporters: new Set(filteredItems.map((item) => item.reporter)).size,
  }

  useEffect(() => {
    fetchQueue()
  }, [fetchQueue])

  return {
    queueItems: filteredItems,
    allQueueItems: queueItems,
    loading,
    searchTerm,
    setSearchTerm,
    reporterFilter,
    setReporterFilter,
    uniqueReporters,
    stats,
    addToQueue,
    removeFromQueue,
    refreshQueue: fetchQueue,
  }
}
