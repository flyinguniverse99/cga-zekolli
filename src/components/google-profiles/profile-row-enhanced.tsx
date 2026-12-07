"use client"

import { useState } from "react"
import {
  FaTrash,
  FaEdit,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaPlus,
  FaPhone,
  FaGlobe,
  FaStar,
  FaUser,
  FaBuilding,
  FaSync,
  FaSpinner,
  FaWhatsapp,
} from "react-icons/fa"
import { formatDate, formatNumber, getStatusColor } from "@/libs/utils/profile-validation"
import type { GoogleProfile } from "@/hooks/use-google-profiles"
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/libs/supabase/auth-context"

interface ProfileRowEnhancedProps {
  profile: GoogleProfile
  onUpdate: (id: string, updates: Partial<GoogleProfile>) => Promise<boolean>
  onRemove: (id: string) => Promise<boolean>
  onAddToQueue: (profileId: string, profileName: string) => void
  isRemoving?: boolean
}

export function ProfileRowEnhanced({
  profile,
  onUpdate,
  onRemove,
  onAddToQueue,
  isRemoving = false,
}: ProfileRowEnhancedProps) {
  const { user } = useAuth() // Get the current user
  const isAdmin = user?.role === 'admin' // Check if the user is an admin

  const [isEditing, setIsEditing] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [editData, setEditData] = useState({
    notes: profile.notes,
    tags: profile.tags.join(", "),
    status: profile.status,
    clientEmail: profile.clientEmail,
    whatsappNumber: profile.whatsappNumber,
  })

  const handleSave = async () => {
    const success = await onUpdate(profile.id, {
      notes: editData.notes,
      tags: editData.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      status: editData.status as "active" | "inactive" | "suspended",
      clientEmail: editData.clientEmail,
      whatsappNumber: editData.whatsappNumber,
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
      clientEmail: profile.clientEmail,
      whatsappNumber: profile.whatsappNumber,
    })
    setIsEditing(false)
  }

  const handleUpdateProfile = async () => {
    setIsUpdating(true)
    try {
      const response = await fetch(`/api/fetch-profile?url=${encodeURIComponent(profile.profileUrl)}`)
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
      const result = await response.json()

      if (result.success) {
        const fetchedData = result.profileData
        const updateData: Partial<GoogleProfile> = {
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
        const success = await onUpdate(profile.id, updateData)
        if (success) {
          toast({
            title: "Profile Updated",
            description: `Successfully updated ${profile.name} with latest information from Google Maps`,
          })
        }
      } else {
        toast({ title: "Update Failed", description: result.message, variant: "destructive" })
      }
    } catch (error) {
      console.error("Error updating profile:", error)
      toast({ title: "Update Error", description: "An error occurred while updating the profile.", variant: "destructive" })
    } finally {
      setIsUpdating(false)
    }
  }

  const renderStarBreakdown = () => {
    if (!profile.reviewBreakdown || Object.keys(profile.reviewBreakdown).length === 0) return null
    return (
      <div className="text-xs text-gray-400 mt-1">
        {Object.entries(profile.reviewBreakdown)
          .sort(([a], [b]) => parseInt(b.split("_")[0]) - parseInt(a.split("_")[0]))
          .map(([key, count]) => (
            <div key={key} className="flex items-center gap-1">
              <span>{key.split("_")[0]}★</span>
              <span>{formatNumber(count)}</span>
            </div>
          ))}
      </div>
    )
  }

  return (
    <tr className="hover:bg-gray-800/50 transition-colors">
      {/* Cells 1 to 13 (unchanged) */}
      <td className="px-4 py-4 max-w-[250px]"><div className="flex items-center gap-3">{profile.profileImage && (<img src={profile.profileImage || "/placeholder.svg"} alt={profile.name} className="w-12 h-12 rounded-full object-cover" />)}<div className="min-w-0"><div className="flex items-center gap-2"><a href={profile.profileUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-gray-300 truncate hover:underline" title={profile.name}>{profile.name}</a>{profile.isVerified && <FaCheckCircle className="text-green-400 text-sm flex-shrink-0" />}</div>{profile.location && (<div className="flex items-center gap-1 text-gray-400 text-sm mt-1"><FaMapMarkerAlt className="text-xs flex-shrink-0" /><span className="truncate" title={profile.location}>{profile.location}</span></div>)}{profile.category && <div className="text-xs text-cyan-400 mt-1">{profile.category}</div>}</div></div></td>
      <td className="px-4 py-4 max-w-[200px]">{isEditing && isAdmin ? (<input type="email" value={editData.clientEmail || ""} onChange={(e) => setEditData({ ...editData, clientEmail: e.target.value })} placeholder="Client's email" className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-gray-300 text-sm" />) : profile.clientEmail ? (<span className="text-gray-300 text-sm truncate" title={profile.clientEmail}>{profile.clientEmail}</span>) : (<span className="text-gray-500 text-sm">N/A</span>)}</td>
      <td className="px-4 py-4 max-w-[200px]">{isEditing && isAdmin ? (<input type="text" value={editData.whatsappNumber || ""} onChange={(e) => setEditData({ ...editData, whatsappNumber: e.target.value })} placeholder="WhatsApp number" className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-gray-300 text-sm" />) : profile.whatsappNumber ? (<div className="flex items-center gap-1"><FaWhatsapp className="text-green-400" /><span className="text-gray-300 text-sm truncate" title={profile.whatsappNumber}>{profile.whatsappNumber}</span></div>) : (<span className="text-gray-500 text-sm">N/A</span>)}</td>
      <td className="px-4 py-4"><div className="flex items-center gap-2">{profile.isUserProfile ? (<><FaUser className="text-blue-400" /><div><div className="text-sm text-blue-400">User</div>{profile.contributionLevel && <div className="text-xs text-gray-400">{profile.contributionLevel}</div>}</div></>) : (<><FaBuilding className="text-green-400" /><div><div className="text-sm text-green-400">Business</div>{profile.priceLevel && <div className="text-xs text-gray-400">{profile.priceLevel}</div>}</div></>)}</div></td>
      <td className="px-4 py-4">{profile.rating ? (<div className="flex items-center gap-2"><div className="flex items-center gap-1"><FaStar className="text-yellow-400 text-sm" /><span className="font-medium text-yellow-400">{profile.rating}</span></div>{renderStarBreakdown()}</div>) : (<span className="text-gray-500 text-sm">N/A</span>)}</td>
      <td className="px-4 py-4 text-center"><div className="text-yellow-400 font-medium">{formatNumber(profile.reviewCount)}</div></td>
      <td className="px-4 py-4 text-center"><div className="text-purple-400 font-medium">{formatNumber(profile.photoCount)}</div></td>
      <td className="px-4 py-4"><div className="space-y-1">{profile.phoneNumber && (<div className="flex items-center gap-1 text-sm"><FaPhone className="text-gray-400 text-xs" /><span className="text-gray-300 truncate" title={profile.phoneNumber}>{profile.phoneNumber}</span></div>)}{profile.website && (<div className="flex items-center gap-1 text-sm"><FaGlobe className="text-gray-400 text-xs" /><a href={`https://${profile.website}`} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 truncate" title={profile.website}>{profile.website}</a></div>)}{profile.hours && (<div className="text-xs text-gray-400 truncate" title={profile.hours}>{profile.hours}</div>)}</div></td>
      <td className="px-4 py-4">{isEditing && isAdmin ? (<select value={editData.status} onChange={(e) => setEditData({ ...editData, status: e.target.value as GoogleProfile["status"] })} className="bg-gray-700 border border-gray-600 rounded px-2 py-1 text-gray-300 text-sm"><option value="active">Active</option><option value="inactive">Inactive</option><option value="suspended">Suspended</option></select>) : (<span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(profile.status)}`}>{profile.status}</span>)}</td>
      <td className="px-4 py-4 max-w-[200px]">{isEditing && isAdmin ? (<input type="text" value={editData.tags} onChange={(e) => setEditData({ ...editData, tags: e.target.value })} placeholder="tag1, tag2, tag3" className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-gray-300 text-sm" />) : (<div className="flex flex-wrap gap-1">{profile.tags.slice(0, 2).map((tag, index) => (<span key={index} className="bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded text-xs">{tag}</span>))}{profile.tags.length > 2 && <span className="text-gray-400 text-xs">+{profile.tags.length - 2} more</span>}</div>)}</td>
      <td className="px-4 py-4 max-w-[200px]">{isEditing && isAdmin ? (<textarea value={editData.notes} onChange={(e) => setEditData({ ...editData, notes: e.target.value })} placeholder="Add notes..." className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-gray-300 text-sm resize-none" rows={2} />) : (<span className="text-gray-400 text-sm truncate block" title={profile.notes}>{profile.notes || "No notes"}</span>)}</td>
      <td className="px-4 py-4 text-gray-400 text-sm">{formatDate(profile.lastUpdated)}</td>
      
      {/* Actions */}
      <td className="px-4 py-4 sticky right-0 bg-gray-800">
        <div className="flex justify-end space-x-2">
            {isEditing && isAdmin ? (
                <>
                    <button onClick={handleSave} className="bg-green-600 hover:bg-green-500 text-white p-2 rounded-md transition-colors text-sm">Save</button>
                    <button onClick={handleCancel} className="bg-gray-600 hover:bg-gray-500 text-white p-2 rounded-md transition-colors text-sm">Cancel</button>
                </>
            ) : (
                <>
                    <button onClick={() => onAddToQueue(profile.id, profile.name)} className="bg-cyan-600 hover:bg-cyan-500 text-white p-2 rounded-md transition-colors" title="Add to queue"><FaPlus className="w-4 h-4" /></button>
                    {isAdmin && (
                        <>
                            <button onClick={handleUpdateProfile} disabled={isUpdating} className="bg-orange-600 hover:bg-orange-500 text-white p-2 rounded-md transition-colors disabled:opacity-50" title="Update profile data from Google Maps">{isUpdating ? <FaSpinner className="w-4 h-4 animate-spin" /> : <FaSync className="w-4 h-4" />}</button>
                            <button onClick={() => setIsEditing(true)} className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-md transition-colors" title="Edit profile"><FaEdit className="w-4 h-4" /></button>
                            <button onClick={() => onRemove(profile.id)} disabled={isRemoving} className="bg-red-500/20 hover:bg-red-500/30 text-red-400 p-2 rounded-md transition-colors disabled:opacity-50" title="Remove profile">{isRemoving ? (<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-400"></div>) : (<FaTrash className="w-4 h-4" />)}</button>
                        </>
                    )}
                </>
            )}
        </div>
      </td>
    </tr>
  )
}
