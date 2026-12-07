"use client"

import { useState } from "react"
import { FaPlus, FaSpinner, FaEye } from "react-icons/fa"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { validateProfileUrl, profileSchema } from "@/libs/utils/profile-validation"
import type { GoogleProfile, GoogleProfileMetrics } from "@/hooks/use-google-profiles"
import { toast } from "@/components/ui/toast"

interface ProfileAddFormProps {
  profiles: GoogleProfile[]
  onAdd: (profileData: Omit<GoogleProfile, "id" | "addedAt" | "lastUpdated">) => Promise<boolean>
  onProfileFetched?: (profileData: GoogleProfileMetrics) => void
}

// Helper function to generate profile identifier for comparison
function generateProfileIdentifier(profileData: any): string {
  if (!profileData || typeof profileData.name !== "string") {
    return `invalid_profile_${Math.random()}`
  }
  const name = profileData.name.toLowerCase().replace(/\s+/g, "_")

  if (profileData.isUserProfile === false && typeof profileData.location === "string") {
    const location = profileData.location.toLowerCase().replace(/\s+/g, "_")
    return `business_${name}_${location}`
  }

  if (profileData.isUserProfile === true) {
    const level = (profileData.contributionLevel || "user").toLowerCase().replace(/\s+/g, "_")
    return `user_${name}_${level}`
  }

  if (typeof profileData.location === "string") {
    const location = profileData.location.toLowerCase().replace(/\s+/g, "_")
    return `business_${name}_${location}`
  }

  return `profile_${name}`
}

export function ProfileAddForm({ profiles, onAdd, onProfileFetched }: ProfileAddFormProps) {
  const [profileUrl, setProfileUrl] = useState("")
  const [clientEmail, setClientEmail] = useState("")
  const [whatsappNumber, setWhatsappNumber] = useState("")
  const [isAdding, setIsAdding] = useState(false)
  const [isFetching, setIsFetching] = useState(false)
  const [fetchedData, setFetchedData] = useState<any>(null)
  const [isDuplicate, setIsDuplicate] = useState(false)

  const [fetchingProgress, setFetchingProgress] = useState(0)
  const [fetchingStep, setFetchingStep] = useState("")

  // Direct profile fetching
  const handleDirectFetchProfile = async () => {
    setFetchedData(null)
    setIsDuplicate(false)

    if (!validateProfileUrl(profileUrl)) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid Google Maps profile or place URL",
        variant: "destructive",
      })
      return
    }

    setIsFetching(true)
    setFetchingProgress(0)
    setFetchingStep("Starting direct profile fetch...")

    try {
      const response = await fetch(`/api/fetch-profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileUrl }),
      })

      const result = await response.json()

      if (response.ok && result.success && result.profileData) {
        // This is the corrected line to access the nested profile data
        const profileData = result.profileData
        const profileIdentifier = generateProfileIdentifier(profileData)
        const existingProfile = profiles.find((p) => generateProfileIdentifier(p) === profileIdentifier)

        setFetchedData(profileData)
        setFetchingProgress(100)
        if (onProfileFetched) onProfileFetched(profileData)

        if (existingProfile) {
          setIsDuplicate(true)
          toast({
            title: "Profile Exists",
            description: `This profile is already in the database. You can view its data but not add it again.`,
          })
        } else {
          setIsDuplicate(false)
          toast({
            title: "Profile Fetched",
            description: `Successfully fetched profile data for "${profileData.name}"`,
          })
        }
      } else {
        throw new Error(result.details || result.message || "Failed to fetch profile data.")
      }
    } catch (error) {
      toast({
        title: "Fetch Failed",
        description: error instanceof Error ? error.message : "An unknown error occurred.",
        variant: "destructive",
      })
      setFetchedData(null)
    } finally {
      setIsFetching(false)
      setFetchingStep("")
      setTimeout(() => setFetchingProgress(0), 2000)
    }
  }

  const handleAdd = async () => {
    if (!fetchedData || isDuplicate) return

    const validation = profileSchema.safeParse({
      url: profileUrl,
      clientEmail,
      whatsappNumber,
    })

    if (!validation.success) {
      toast({
        title: "Invalid Input",
        description: validation.error.issues.map((issue) => issue.message).join(", "),
        variant: "destructive",
      })
      return
    }

    setIsAdding(true)
    try {
      const profileData: Omit<GoogleProfile, "id" | "addedAt" | "lastUpdated"> = {
        name: fetchedData.name,
        profileUrl: fetchedData.profileUrl,
        profileImage: fetchedData.profileImage,
        isVerified: fetchedData.isVerified,
        bio: fetchedData.bio,
        location: fetchedData.location,
        reviewCount: fetchedData.reviewCount,
        photoCount: fetchedData.photoCount,
        contributionLevel: fetchedData.contributionLevel || "",
        tags: [],
        notes: "",
        status: "active",
        clientEmail: validation.data.clientEmail,
        whatsappNumber: validation.data.whatsappNumber,
        category: fetchedData.category || "",
        rating: fetchedData.rating || 0,
        priceLevel: fetchedData.priceLevel || "",
        phoneNumber: fetchedData.phoneNumber || "",
        website: fetchedData.website || "",
        hours: fetchedData.hours || "",
        isUserProfile: fetchedData.isUserProfile || false,
        reviewBreakdown: fetchedData.reviewBreakdown || {},
      }

      const success = await onAdd(profileData)
      if (success) {
        setProfileUrl("")
        setClientEmail("")
        setWhatsappNumber("")
        setFetchedData(null)
        setIsDuplicate(false)
      }
    } finally {
      setIsAdding(false)
    }
  }

  const isValid = validateProfileUrl(profileUrl)

  return (
    <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm mb-6">
      <CardHeader>
        <CardTitle className="text-xl text-slate-100 flex items-center gap-2">
          <FaPlus className="h-5 w-5 text-cyan-400" />
          Add Google Profile
        </CardTitle>
        <CardDescription className="text-slate-400">
          Fetch and add Google Maps profiles or business listings to your database.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* URL Input */}
        <div className="space-y-2">
          <label className="text-slate-300 text-sm font-medium">Profile URL</label>
          <div className="flex gap-2">
            <input
              type="url"
              value={profileUrl}
              onChange={(e) => setProfileUrl(e.target.value)}
              placeholder="https://maps.google.com/place/... or https://maps.app.goo.gl/..."
              className="flex-1 bg-slate-800/50 border border-slate-600/50 rounded-md px-3 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400/60"
              disabled={isFetching}
            />
            <Button
              onClick={handleDirectFetchProfile}
              disabled={!isValid || isFetching}
              className="bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50"
            >
              {isFetching ? <FaSpinner className="animate-spin mr-2" /> : <FaEye className="mr-2" />}
              {isFetching ? "Fetching..." : "Fetch Profile"}
            </Button>
          </div>
        </div>

        {/* URL Format Help */}
        <div className="text-xs text-slate-500 bg-slate-800/30 rounded-lg p-3">
          <p className="mb-2 font-medium text-slate-400">Supported URL formats:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Google Maps place URLs: https://maps.google.com/place/...</li>
            <li>Google Maps profile URLs: https://maps.google.com/contrib/...</li>
            <li>Short URLs: https://maps.app.goo.gl/...</li>
            <li>Direct Google URLs: https://www.google.com/maps/place/...</li>
          </ul>
        </div>

        {/* Validation Messages */}
        {profileUrl && !validateProfileUrl(profileUrl) && (
          <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg p-3">
            Please enter a valid Google Maps profile or place URL
          </div>
        )}

        {/* Enhanced Fetching Progress */}
        {isFetching && (
          <div className="space-y-4">
            <Separator className="bg-slate-700/50" />
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <FaSpinner className="h-5 w-5 animate-spin text-cyan-400" />
                <span className="text-slate-200 font-medium">
                  Fetching profile
                </span>
              </div>
              {fetchingProgress > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">{fetchingStep || "Processing..."}</span>
                    <span className="text-slate-300">{fetchingProgress}%</span>
                  </div>
                  <Progress value={fetchingProgress} className="h-2" />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Profile Preview */}
        {fetchedData && !isFetching && (
          <div className="space-y-4">
            <Separator className="bg-slate-700/50" />
            <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <h4 className="text-cyan-400 font-medium">Profile Preview</h4>
                {isDuplicate && (
                  <Badge variant="outline" className="text-xs bg-yellow-500/10 text-yellow-400 border-yellow-500/30">
                    Already Exists
                  </Badge>
                )}
              </div>

              <div className="flex items-start gap-4">
                {fetchedData.profileImage && (
                  <img
                    src={fetchedData.profileImage || "/placeholder.svg"}
                    alt={fetchedData.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-slate-600"
                  />
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h5 className="text-white font-medium">{fetchedData.name}</h5>
                    {fetchedData.isVerified && (
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Verified</Badge>
                    )}
                    {fetchedData.isUserProfile ? (
                      <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">User Profile</Badge>
                    ) : (
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Business</Badge>
                    )}
                  </div>

                  {fetchedData.category && <p className="text-cyan-400 text-sm mb-1">🏷️ {fetchedData.category}</p>}
                  {fetchedData.location && <p className="text-slate-400 text-sm mb-1">📍 {fetchedData.location}</p>}

                  <div className="flex gap-4 text-sm text-slate-400 mb-2">
                    {fetchedData.rating > 0 && <span className="text-yellow-400">⭐ {fetchedData.rating}</span>}
                    <span>📝 {fetchedData.reviewCount} reviews</span>
                    <span>📸 {fetchedData.photoCount} photos</span>
                  </div>

                  {(fetchedData.phoneNumber || fetchedData.website || fetchedData.hours) && (
                    <div className="text-sm text-slate-400 mb-2 space-y-1">
                      {fetchedData.phoneNumber && <div>📞 {fetchedData.phoneNumber}</div>}
                      {fetchedData.website && <div>🌐 {fetchedData.website}</div>}
                      {fetchedData.hours && <div>🕒 {fetchedData.hours}</div>}
                      {fetchedData.priceLevel && <div>💰 {fetchedData.priceLevel}</div>}
                    </div>
                  )}

                  {fetchedData.reviewBreakdown && Object.keys(fetchedData.reviewBreakdown).length > 0 && (
                    <div className="text-sm text-slate-400 mb-2">
                      <div className="font-medium text-slate-300 mb-1">Review Breakdown:</div>
                      <div className="grid grid-cols-5 gap-2 text-xs">
                        {Object.entries(fetchedData.reviewBreakdown)
                          .sort(([a], [b]) => Number.parseInt(b.split("_")[0]) - Number.parseInt(a.split("_")[0]))
                          .map(([key, count]) => {
                            const stars = key.split("_")[0]
                            return (
                              <div key={key} className="bg-slate-700/50 rounded px-2 py-1 text-center">
                                <div>{stars}★</div>
                                <div className="text-yellow-400"><>{count}</></div>
                              </div>
                            )
                          })}
                      </div>
                    </div>
                  )}

                  {fetchedData.bio && (
                    <p className="text-slate-300 text-sm mt-2 bg-slate-700/30 rounded p-2">{fetchedData.bio}</p>
                  )}

                  <div className="mt-4 space-y-3">
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="Client's email (optional)"
                      className="w-full bg-slate-700/50 border border-slate-600/50 rounded-md px-3 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400/60"
                    />
                    <input
                      type="text"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="WhatsApp number (optional)"
                      className="w-full bg-slate-700/50 border border-slate-600/50 rounded-md px-3 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400/60"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <Button
                  onClick={handleAdd}
                  disabled={isAdding || isDuplicate}
                  className="bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50"
                >
                  <FaPlus className="mr-2" />
                  {isDuplicate ? "Profile Exists" : isAdding ? "Adding..." : "Add Profile"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
