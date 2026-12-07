"use client"
import { useState } from "react"
import {
  getQueueItemsFromSupabase,
  getReviewRemovalRequestsFromSupabase,
  updateQueueItemInSupabase,
} from "@/libs/supabase/data"
import { useSupabase } from "@/libs/supabase/SupabaseProvider"

export default function MigrationPage() {
  const { db } = useSupabase()
  const [migrationStatus, setMigrationStatus] = useState("Idle")

  const handleMigration = async () => {
    setMigrationStatus("Running...")
    try {
      const queueItems = await getQueueItemsFromSupabase(db)
      const reviewRequests = await getReviewRemovalRequestsFromSupabase(db)

      for (const queueItem of queueItems) {
        const matchingRequest = reviewRequests.find(
          (request) => request.reviewLink === queueItem.reviewLink
        )

        if (matchingRequest) {
          await updateQueueItemInSupabase(db, queueItem.id, {
            reviewer: matchingRequest.reviewer,
            reviewText: matchingRequest.reviewText,
          })
        }
      }

      setMigrationStatus("Migration completed successfully!")
    } catch (error) {
      console.error("Migration failed:", error)
      setMigrationStatus("Migration failed. Check the console for details.")
    }
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Data Migration</h1>
      <p className="mb-4">
        Click the button below to migrate reviewer and review text data from
        history requests to the queue.
      </p>
      <button
        onClick={handleMigration}
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        disabled={migrationStatus === "Running..."}
      >
        {migrationStatus === "Running..." ? "Migrating..." : "Start Migration"}
      </button>
      <p className="mt-4">Status: {migrationStatus}</p>
    </div>
  )
}
