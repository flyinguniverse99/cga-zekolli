"use client"

import { useState } from "react"
import { FaTrash, FaEdit, FaExternalLinkAlt, FaCheckCircle, FaMapMarkerAlt } from "react-icons/fa"
import { formatDate, formatNumber, getStatusColor, getContributionLevelColor } from "@/libs/utils/profile-validation"
import type { GoogleProfile } from "@/hooks/use-google-profiles"

interface ProfileRowProps {
  profile: GoogleProfile
  onUpdate: (id: string, updates: Partial<GoogleProfile>) => Promise<boolean>
  onRemove: (id: string) => Promise<boolean>
  isRemoving?: boolean
}

export function ProfileRow({ profile, onUpdate, onRemove, isRemoving = false }: ProfileRowProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({
    notes: profile.notes,
    tags: profile.tags.join(", "),
    status: profile.status,
  })

  const handleSave = async () => {
    const success = await onUpdate(profile.id, {
      notes: editData.notes,
      tags: editData.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      status: editData.status as "active" | "inactive" | "suspended",
    })
    if (success) {
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setEditData({
      notes: profile.notes,
      tags: profile.tags.join(", "),
      status: profile.status,
    })
    setIsEditing(false)
  }

  return (
    <tr className="hover:bg-gray-800/50 transition-colors">
      {/* Profile Info */}
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          {profile.profileImage && (
            <img
              src={profile.profileImage || "/placeholder.svg"}
              alt={profile.name}
              className="w-10 h-10 rounded-full object-cover"
            />
          )}
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-300">{profile.name}</span>
              {profile.isVerified && <FaCheckCircle className="text-green-400 text-sm" />}
            </div>
            {profile.location && (
              <div className="flex items-center gap-1 text-gray-400 text-sm">
                <FaMapMarkerAlt className="text-xs" />
                {profile.location}
              </div>
            )}
          </div>
        </div>
      </td>

      {/* Contribution Level */}
      <td className="px-4 py-4">
        <span className={`text-sm ${getContributionLevelColor(profile.contributionLevel)}`}>
          {profile.contributionLevel || "N/A"}
        </span>
      </td>

      {/* Stats */}
      <td className="px-4 py-4 text-center">
        <div className="text-yellow-400 font-medium">{formatNumber(profile.reviewCount)}</div>
      </td>
      <td className="px-4 py-4 text-center">
        <div className="text-purple-400 font-medium">{formatNumber(profile.photoCount)}</div>
      </td>

      {/* Status */}
      <td className="px-4 py-4">
        {isEditing ? (
          <select
            value={editData.status}
            onChange={(e) =>
              setEditData({ ...editData, status: e.target.value as GoogleProfile["status"] })
            }
            className="bg-gray-700 border border-gray-600 rounded px-2 py-1 text-gray-300 text-sm"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        ) : (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(profile.status)}`}>
            {profile.status}
          </span>
        )}
      </td>

      {/* Tags */}
      <td className="px-4 py-4 max-w-[200px]">
        {isEditing ? (
          <input
            type="text"
            value={editData.tags}
            onChange={(e) => setEditData({ ...editData, tags: e.target.value })}
            placeholder="tag1, tag2, tag3"
            className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-gray-300 text-sm"
          />
        ) : (
          <div className="flex flex-wrap gap-1">
            {profile.tags.slice(0, 3).map((tag, index) => (
              <span key={index} className="bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded text-xs">
                {tag}
              </span>
            ))}
            {profile.tags.length > 3 && <span className="text-gray-400 text-xs">+{profile.tags.length - 3} more</span>}
          </div>
        )}
      </td>

      {/* Notes */}
      <td className="px-4 py-4 max-w-[200px]">
        {isEditing ? (
          <textarea
            value={editData.notes}
            onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
            placeholder="Add notes..."
            className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-gray-300 text-sm resize-none"
            rows={2}
          />
        ) : (
          <span className="text-gray-400 text-sm truncate block" title={profile.notes}>
            {profile.notes || "No notes"}
          </span>
        )}
      </td>

      {/* Last Updated */}
      <td className="px-4 py-4 text-gray-400 text-sm">{formatDate(profile.lastUpdated)}</td>

      {/* Actions */}
      <td className="px-4 py-4">
        <div className="flex justify-end space-x-2">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                className="bg-green-600 hover:bg-green-500 text-white p-2 rounded-md transition-colors text-sm"
              >
                Save
              </button>
              <button
                onClick={handleCancel}
                className="bg-gray-600 hover:bg-gray-500 text-white p-2 rounded-md transition-colors text-sm"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <a href={profile.profileUrl} target="_blank" rel="noopener noreferrer">
                <button
                  className="bg-gray-700 hover:bg-gray-600 text-gray-300 p-2 rounded-md transition-colors"
                  title="View profile"
                >
                  <FaExternalLinkAlt className="w-4 h-4" />
                </button>
              </a>
              <button
                onClick={() => setIsEditing(true)}
                className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-md transition-colors"
                title="Edit profile"
              >
                <FaEdit className="w-4 h-4" />
              </button>
              <button
                onClick={() => onRemove(profile.id)}
                disabled={isRemoving}
                className="bg-red-500/20 hover:bg-red-500/30 text-red-400 p-2 rounded-md transition-colors disabled:opacity-50"
                title="Remove profile"
              >
                {isRemoving ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-400"></div>
                ) : (
                  <FaTrash className="w-4 h-4" />
                )}
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  )
}
