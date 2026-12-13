
"use client"

import { memo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { FaSync, FaRedo, FaExternalLinkAlt, FaSave, FaEnvelope, FaWhatsapp, FaEdit } from "react-icons/fa"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { TableCell } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import type { ReviewRequest } from "@/hooks/use-request-history"
import { useParams } from "next/navigation"

const statusStyles: { [key: string]: string } = {
  pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  completed: "bg-green-500/20 text-green-400 border-green-500/30",
  failed: "bg-red-500/20 text-red-400 border-red-500/30",
}

const highlightColor = (text: string, highlight: string) => {
  if (!highlight) return text
  const parts = text.split(new RegExp(`(${highlight})`, "gi"))
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === highlight.toLowerCase() ? (
          <span key={i} className="bg-yellow-500/30">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  )
}

interface RequestRowProps {
    request: ReviewRequest
    searchTerm: string
    onRetry: (request: ReviewRequest) => void
    onCheckStatus: (requestId: string, reviewLink: string) => void
    checkingId: string | null
    processingId: string | null
    isSelected: boolean
    onUpdateTrackingId: (requestId: string, trackingId: string) => void
    onUpdateReviewLink: (requestId: string, reviewLink: string) => void
    userRole?: "admin" | "reporter" | "editor" | "viewer"
    onToggleSelection: (id: string, isSelected: boolean) => void;
  }

export const RequestRow = memo(
  ({
    request,
    searchTerm,
    onRetry,
    onCheckStatus,
    checkingId,
    processingId,
    isSelected,
    onUpdateTrackingId,
    onUpdateReviewLink,
    userRole,
    onToggleSelection
  }: RequestRowProps) => {

  const params = useParams();
  const region = params.region || "de";
  const [trackingId, setTrackingId] = useState(request.trackingId || "")
  const [isEditing, setIsEditing] = useState(false)
  const [editLink, setEditLink] = useState(request.reviewLink)
  const isReporter = userRole === 'reporter';
  const canEditTrackingId = userRole === "admin";

    const handleSaveTrackingId = () => {
      onUpdateTrackingId(request.id, trackingId)
    }

    const handleSaveLink = () => {
      onUpdateReviewLink(request.id, editLink)
      setIsEditing(false)
    }

    return (
      <>
        {!isReporter && (
          <TableCell>
            <Checkbox
              checked={isSelected}
              onCheckedChange={(checked) => onToggleSelection(request.id, !!checked)}
              disabled={request.status !== "completed" || !!request.invoiceId}
            />
          </TableCell>
        )}
        <TableCell>
          <div className="flex items-center gap-3">
            <Image
              src={request.profileImage || "/placeholder-logo.svg"}
              alt={request.companyName}
              width={40}
              height={40}
              className="rounded-full object-cover"
            />
            <div>
              <Link
                href={`/${region}/profiles?profile=${request.profileId}`}
                className="font-semibold text-cyan-400 hover:underline"
              >
                {highlightColor(request.companyName, searchTerm)}
              </Link>
              <div className="text-xs text-gray-400">
                {isEditing ? (
                  <Input
                    type="text"
                    value={editLink}
                    onChange={(e) => setEditLink(e.target.value)}
                    placeholder="Review URL"
                    className="h-8 text-xs bg-gray-700 border-gray-600 text-white"
                    disabled={isReporter}
                  />
                ) : (
                  <a
                    href={request.reviewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {highlightColor(request.reviewer, searchTerm)}
                  </a>
                )}
              </div>
            </div>
          </div>
        </TableCell>
        <TableCell className="text-sm text-gray-400">
          <div className="flex flex-col gap-1">
            {request.clientEmail && (
              <div className="flex items-center gap-1.5">
                <FaEnvelope className="text-gray-500" />
                <span className="text-xs">{request.clientEmail}</span>
              </div>
            )}
            {request.whatsup && (
              <div className="flex items-center gap-1.5">
                <FaWhatsapp className="text-gray-500" />
                <span className="text-xs">{request.whatsup}</span>
              </div>
            )}
          </div>
        </TableCell>
        <TableCell className="text-sm text-gray-400">
          <Badge
            className={`whitespace-nowrap ${
              statusStyles[request.status] || "bg-gray-500/20 text-gray-400"
            }`}
          >
            {request.invoiceId && (
              <span className="mr-1.5"> invoiced </span>
            )}
            {request.status}
          </Badge>
          {request.status === 'failed' && request.errorMessage && (
             <div className="text-xs text-red-400/80 mt-1 max-w-xs truncate" title={request.errorMessage}>
               {request.errorMessage}
             </div>
           )}
        </TableCell>
        {canEditTrackingId && (
          <TableCell>
            <div className="flex items-center gap-2">
              <Input
                type="text"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                placeholder="Tracking ID"
                className="h-8 text-xs bg-gray-700 border-gray-600 text-white"
              />
              <Button size="sm" onClick={handleSaveTrackingId} variant="outline" className="h-8">
                <FaSave />
              </Button>
            </div>
          </TableCell>
        )}
        <TableCell className="text-xs">
          <div>{new Date(request.submittedAt).toLocaleDateString()}</div>
          <div className="text-gray-400">
            {new Date(request.submittedAt).toLocaleTimeString()}
          </div>
        </TableCell>
        <TableCell className="text-xs text-gray-400">{request.reporter}</TableCell>
        <TableCell className="text-right font-mono text-cyan-400/90">
          ${(request.price || 0).toFixed(2)}
        </TableCell>
        <TableCell className="text-center">
          <div className="flex items-center justify-center gap-2">
            {isEditing ? (
              <>
                <Button size="sm" variant="outline" onClick={handleSaveLink} className="w-24">
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditLink(request.reviewLink)
                    setIsEditing(false)
                  }}
                  className="w-24"
                >
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onCheckStatus(request.id, request.reviewLink)}
                  disabled={
                    checkingId === request.id ||
                    processingId === request.id
                  }
                  className="w-28"
                >
                  {checkingId === request.id ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <FaSync className="mr-2 h-3 w-3" />
                  )}
                  Check Status
                </Button>
                {!isReporter && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onRetry(request)}
                      disabled={
                        processingId === request.id || checkingId === request.id
                      }
                      className="w-24"
                    >
                      {processingId === request.id ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <FaRedo className="mr-2 h-3 w-3" />
                      )}
                      Retry
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsEditing(true)}
                      className="w-24"
                    >
                      <FaEdit className="mr-2 h-3 w-3" /> Edit
                    </Button>
                  </>
                )}
                {/* {request.screenshotUrl && (
                  <a
                    href={request.screenshotUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button size="sm" variant="outline" className="w-10">
                      <FaExternalLinkAlt />
                    </Button>
                  </a>
                )} */}
              </>
            )}
          </div>
        </TableCell>
    </>
    )
  },
)
RequestRow.displayName = "RequestRow"
