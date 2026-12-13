"use client"

import { useState, useEffect, useCallback } from "react"
import { useDebounce } from "@/hooks/use-debounce"
import {
  Plus,
  Minus,
  Eye,
  Loader2,
  Building,
  UserIcon,
  DollarSign,
  Hash,
  LinkIcon,
  Search,
  AlertTriangle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { toast } from "@/components/ui/toast"
import { Progress } from "@/components/ui/progress"
import type { QueueItemWithProfile } from "@/hooks/use-queue-with-profiles"
import type { GoogleProfile } from "@/hooks/use-google-profiles"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface Review {
  businessName: string
  reviewerName: string
  reviewText: string
  reviewUrl: string
  hasOwnerResponse: boolean
  ratings?: Record<string, string>
  starRating: number
}

interface SimplifiedQueueAddFormProps {
  users: { uid: string; email: string; name?: string }[]
  profiles: GoogleProfile[]
  queueItems: QueueItemWithProfile[]
  onAdd: (
    reviewLink: string,
    price: number,
    reporterEmail: string,
    profileId?: string,
    reviewer?: string,
    reviewText?: string,
    notes?: string,
    hasOwnerResponse?: boolean,
  ) => Promise<boolean>
  onBulkAdd: (reviews: Review[], reporterEmail: string, profileId?: string, price?: number) => Promise<string[]>
  reporter: string
  setReporter: (reporter: string) => void
  selectedProfile: string
  setSelectedProfile: (profileId: string) => void
}

export function SimplifiedQueueAddForm({
  users,
  profiles,
  queueItems,
  onAdd,
  onBulkAdd,
  reporter,
  setReporter,
  selectedProfile,
  setSelectedProfile,
}: SimplifiedQueueAddFormProps) {
  const [reviewLinks, setReviewLinks] = useState<string[]>([""])
  const [scrapeCount, setScrapeCount] = useState<number>(0)
  const [price, setPrice] = useState<number>(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [scrapedReviews, setScrapedReviews] = useState<Review[]>([])
  const [isScrapingPreview, setIsScrapingPreview] = useState(false)
  const [reviewPreviews, setReviewPreviews] = useState<{ [key: string]: Review }>({})
  const [previewErrors, setPreviewErrors] = useState<Record<string, string>>({})
  const [isFetchingPreviews, setIsFetchingPreviews] = useState<Set<string>>(new Set())
  const [profileSearch, setProfileSearch] = useState("")
  const [reporterSearch, setReporterSearch] = useState("")

  const debouncedProfileSearch = useDebounce(profileSearch, 300)
  const debouncedReporterSearch = useDebounce(reporterSearch, 300)

  // New state for manual link previews
  const [isPreviewingLinks, setIsPreviewingLinks] = useState(false)
  const [linkPreviewProgress, setLinkPreviewProgress] = useState(0)

  const isProfileSelected = !!selectedProfile

  const [scrapingProgress, setScrapingProgress] = useState(0)
  const [scrapingStep, setScrapingStep] = useState("")

  const selectedProfileData = profiles.find((p) => p.id === selectedProfile)

  // Auto-fill profile URL when profile is selected
  useEffect(() => {
    if (selectedProfileData && scrapeCount > 0) {
      // Auto-set scrape count when profile is selected
    }
  }, [selectedProfileData, scrapeCount])

  // Fetch preview for individual links using the new scraper API
  const fetchReviewPreview = useCallback(
    async (link: string, index: number) => {
      const validPatterns = [
        "maps.google.com",
        "maps.app.goo.gl",
        "google.com/maps",
        "goo.gl/maps",
        "g.co/maps",
        "goo.gl",
      ]
      const isValidLink = validPatterns.some((pattern) => link.includes(pattern))
      if (!link || !isValidLink || isFetchingPreviews.has(link)) return false

      setIsFetchingPreviews((prev) => new Set(prev).add(link))
      setPreviewErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[link]
        return newErrors
      })

      try {
        // Updated to use the new single review scraping endpoint
        const response = await fetch(`/api/scrape-single-review`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reviewUrl: link,
          }),
        })

        const result = await response.json()

        if (result.success && result.review) {
          setReviewPreviews((prev) => ({
            ...prev,
            [link]: result.review,
          }))
          return true
        } else {
          throw new Error(result.message || "Failed to fetch preview")
        }
      } catch (error) {
        console.error("Error fetching review preview:", error)
        setPreviewErrors((prev) => ({
          ...prev,
          [link]: error instanceof Error ? error.message : "Failed to fetch review preview.",
        }))
        return false
      } finally {
        setIsFetchingPreviews((prev) => {
          const newSet = new Set(prev)
          newSet.delete(link)
          return newSet
        })
      }
    },
    [isFetchingPreviews],
  )

  // Auto-fetch preview when link changes with improved debouncing
  useEffect(() => {
    if (!isProfileSelected) return
    reviewLinks.forEach((link, index) => {
      const validPatterns = [
        "maps.google.com",
        "maps.app.goo.gl",
        "google.com/maps",
        "goo.gl/maps",
        "g.co/maps",
        "goo.gl",
      ]
      const isValidLink = validPatterns.some((pattern) => link.includes(pattern))
      if (link && isValidLink && !reviewPreviews[link] && !isFetchingPreviews.has(link)) {
        const timeoutId = setTimeout(() => {
          fetchReviewPreview(link, index)
        }, 1500)
        return () => clearTimeout(timeoutId)
      }
    })
  }, [reviewLinks, reviewPreviews, fetchReviewPreview, isFetchingPreviews, isProfileSelected])

  const handleLinkChange = useCallback(
    (index: number, value: string): boolean => {
      const trimmed = value.trim()
      if (trimmed && reviewLinks.some((link, i) => i !== index && link.trim() === trimmed)) {
        toast({
          title: "Duplicate Link",
          description: "This review link is already added",
          variant: "destructive",
        })
        return false
      }
      const newLinks = [...reviewLinks]
      newLinks[index] = value
      setReviewLinks(newLinks)
      return true
    },
    [reviewLinks],
  )

  const handleLinkPaste = useCallback(
    (index: number, value: string) => {
      if (!isProfileSelected) {
        toast({
          title: "Profile Required",
          description: "Please select a profile first to add review links",
          variant: "destructive",
        })
        return
      }

      // Immediate preview fetch for pasted links
      if (value && value.includes("google") && !reviewPreviews[value] && !isFetchingPreviews.has(value)) {
        const validPatterns = [
          "maps.google.com",
          "maps.app.goo.gl",
          "google.com/maps",
          "goo.gl/maps",
          "g.co/maps",
          "goo.gl", // This will catch your shortened link
        ]

        const isValidReviewLink = validPatterns.some((pattern) => value.includes(pattern))

        if (isValidReviewLink) {
          // Fetch immediately on paste
          setTimeout(() => {
            fetchReviewPreview(value, index)
          }, 500) // Short delay to allow UI to update
        }
      }
    },
    [reviewPreviews, isFetchingPreviews, fetchReviewPreview, isProfileSelected],
  )

  // New function to manually preview all valid links
  const handlePreviewLinks = async () => {
    const validLinks = Array.from(
      new Set(
        reviewLinks.filter((link) => {
          const trimmedLink = link.trim()
          if (!trimmedLink) return false

          const validPatterns = [
            "maps.google.com",
            "maps.app.goo.gl",
            "google.com/maps",
            "goo.gl/maps",
            "g.co/maps",
            "goo.gl",
          ]

          return validPatterns.some((pattern) => trimmedLink.includes(pattern))
        }),
      ),
    )

    if (validLinks.length === 0) {
      toast({
        title: "No Valid Links",
        description: "Please add at least one valid Google Maps review link",
        variant: "destructive",
      })
      return
    }

    setIsPreviewingLinks(true)
    setLinkPreviewProgress(0)

    try {
      let successCount = 0
      for (let i = 0; i < validLinks.length; i++) {
        const link = validLinks[i]

        // Skip if already previewed
        if (reviewPreviews[link]) {
          successCount++
          setLinkPreviewProgress(((i + 1) / validLinks.length) * 100)
          continue
        }

        // Update progress
        setLinkPreviewProgress((i / validLinks.length) * 100)

        // Fetch preview for this link
        if (await fetchReviewPreview(link, reviewLinks.indexOf(link))) {
          successCount++
        }

        // Small delay between requests to avoid overwhelming the server
        if (i < validLinks.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 1000))
        }
      }

      setLinkPreviewProgress(100)

      toast({
        title: successCount === validLinks.length ? "Preview Complete" : "Preview Incomplete",
        description: `Fetched ${successCount} of ${validLinks.length} reviews. Check the warning icons for details.`,
        variant: successCount === validLinks.length ? "default" : "destructive",
      })
    } catch (error) {
      console.error("Error previewing links:", error)
      toast({
        title: "Preview Error",
        description: "Some links failed to preview. Check individual link status.",
        variant: "destructive",
      })
    } finally {
      setIsPreviewingLinks(false)
      setTimeout(() => setLinkPreviewProgress(0), 2000) // Reset progress after 2 seconds
    }
  }

  // Direct preview scraping (synchronous)
  const handleDirectScrapePreview = async () => {
    if (!selectedProfileData || scrapeCount <= 0) return

    setIsScrapingPreview(true)
    setScrapingProgress(0)
    setScrapingStep("Starting scraping...")

    try {
      const response = await fetch(`/api/scrape-reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          profileUrl: selectedProfileData.profileUrl,
          reviewCount: scrapeCount,
        }),
      })

      const result = await response.json()

      if (result.success && result.reviews) {
        setScrapedReviews(result.reviews)
        setScrapingProgress(100)
        toast({
          title: "Preview Complete",
          description: `Successfully scraped ${result.reviews.length} reviews`,
        })
      } else {
        toast({
          title: "Scraping Failed",
          description: result.message || "Failed to scrape reviews",
          variant: "destructive",
        })
        setScrapedReviews([])
      }
    } catch (error) {
      console.error("Error scraping reviews:", error)
      toast({
        title: "Error",
        description: "Failed to scrape reviews",
        variant: "destructive",
      })
      setScrapedReviews([])
    } finally {
      setIsScrapingPreview(false)
      setScrapingStep("")
    }
  }

  const handleScrapePreview = async () => {
    await handleDirectScrapePreview()
  }

  const addReviewLink = () => {
    setReviewLinks([...reviewLinks, ""])
  }

  const removeReviewLink = (index: number) => {
    const newLinks = reviewLinks.filter((_, i) => i !== index)
    setReviewLinks(newLinks.length === 0 ? [""] : newLinks)
  }

  const validateInputs = () => {
    if (!reporter) {
      toast({ title: "Error", description: "Please select a reporter", variant: "destructive" })
      return false
    }

    if (price <= 0) {
      toast({ title: "Error", description: "Price must be greater than 0", variant: "destructive" })
      return false
    }

    const validLinks = reviewLinks.filter((link) => link.trim())
    if (validLinks.length === 0 && scrapedReviews.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one review link or scrape reviews",
        variant: "destructive",
      })
      return false
    }

    if (scrapeCount > 0 && scrapedReviews.length === 0) {
      toast({
        title: "Preview Required",
        description: "Please click the preview button to scrape reviews first",
        variant: "destructive",
      })
      return false
    }

    return true
  }

  const handleImportToQueue = async () => {
    if (!validateInputs()) return

    setIsProcessing(true)

    try {
      const selectedUser = users.find((user) => user.uid === reporter)
      const reporterEmail = selectedUser?.email || reporter

      let successCount = 0
      let errorCount = 0
      const successfulScrapedLinks = new Set<string>()
      const successfulManualLinks = new Set<string>()

      const existingLinks = new Set(queueItems.map((item) => item.reviewLink))
      let uniqueScrapedReviews: Review[] = []

      // Process scraped reviews first
      if (scrapedReviews.length > 0) {
        uniqueScrapedReviews = Array.from(
          new Map(scrapedReviews.map((r) => [r.reviewUrl, r])).values(),
        ).filter((r) => !existingLinks.has(r.reviewUrl))
        try {
          const addedLinks = await onBulkAdd(
            uniqueScrapedReviews,
            reporterEmail,
            selectedProfile || undefined,
            price,
          )
          addedLinks.forEach((link) => {
            successCount++
            successfulScrapedLinks.add(link)
            existingLinks.add(link)
          })
          errorCount += uniqueScrapedReviews.length - addedLinks.length
        } catch (error) {
          console.error("Error with bulk add:", error)
          errorCount += uniqueScrapedReviews.length
        }
      }

      const scrapedReviewLinks = new Set(uniqueScrapedReviews.map((r) => r.reviewUrl))

      // Process individual links
      const validLinks = reviewLinks.filter((link) => link.trim())
      const uniqueLinks = Array.from(new Set(validLinks))
      if (uniqueLinks.length < validLinks.length) {
        toast({
          title: "Duplicate Links Removed",
          description: "Duplicate review links were removed",
          variant: "destructive",
        })
      }
      for (const link of uniqueLinks) {
        if (existingLinks.has(link) || scrapedReviewLinks.has(link)) {
          toast({
            title: "Duplicate Skipped",
            description: `Review link already exists in queue: ${link.substring(0, 50)}...`,
            variant: "destructive",
          })
          continue
        }

        const preview = reviewPreviews[link]
        try {
          const added = await onAdd(
            link,
            price,
            reporterEmail,
            selectedProfile || undefined,
            preview?.reviewerName || undefined,
            preview?.reviewText || undefined,
            undefined,
            preview?.hasOwnerResponse || false,
          )
          if (added) {
            successCount++
            successfulManualLinks.add(link)
            existingLinks.add(link)
          } else {
            errorCount++
          }
        } catch (error) {
          console.error("Error adding individual review:", error)
          errorCount++
        }
      }

      // Reset form only if some items were successful
      if (successCount > 0) {
        const remainingManualLinks = uniqueLinks.filter((link) => !successfulManualLinks.has(link))
        const remainingScrapedReviews = uniqueScrapedReviews.filter(
          (review) => !successfulScrapedLinks.has(review.reviewUrl),
        )
        setReviewLinks(remainingManualLinks.length > 0 ? remainingManualLinks : [""])
        setScrapeCount(remainingScrapedReviews.length > 0 ? scrapeCount : 0)
        setScrapedReviews(remainingScrapedReviews)
        setReviewPreviews((prev) =>
          Object.fromEntries(
            Object.entries(prev).filter(([link]) => !successfulManualLinks.has(link)),
          ),
        )
        setPreviewErrors((prev) =>
          Object.fromEntries(
            Object.entries(prev).filter(([link]) => !successfulManualLinks.has(link)),
          ),
        )
        toast({
          title: "Import Complete",
          description: `Successfully imported ${successCount} reviews${errorCount > 0 ? `. ${errorCount} failed.` : ""}`,
        })
      } else if (errorCount > 0) {
        toast({
          title: "Import Failed",
          description: "All reviews failed to import. Please try again.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error importing to queue:", error)
      toast({
        title: "Error",
        description: "Failed to import reviews to queue",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const totalItemsToAdd = scrapedReviews.length + reviewLinks.filter((link) => link.trim()).length
  const totalValue = totalItemsToAdd * price

  const canImport = () => {
    const hasValidLinks = reviewLinks.some((link) => link.trim())
    const hasScrapedReviews = scrapedReviews.length > 0
    const needsPreview = scrapeCount > 0 && scrapedReviews.length === 0
    return !isProcessing && (hasValidLinks || hasScrapedReviews) && !needsPreview && reporter && price > 0
  }

  // Check if we have valid links for preview - Updated to handle all Google Maps link formats
  const hasValidLinksForPreview = useCallback(() => {
    return reviewLinks.some((link) => {
      const trimmedLink = link.trim()
      if (!trimmedLink) return false

      // Check for various Google Maps URL patterns
      const validPatterns = [
        "maps.google.com",
        "maps.app.goo.gl",
        "google.com/maps",
        "goo.gl/maps",
        "g.co/maps",
        // Handle any goo.gl shortened links that might redirect to Google Maps
        "goo.gl",
      ]

      return validPatterns.some((pattern) => trimmedLink.includes(pattern))
    })
  }, [reviewLinks])

  // Check if bulk scraping preview is available
  const canBulkPreview = () => {
    return selectedProfileData && scrapeCount > 0 && !isScrapingPreview && isProfileSelected
  }

  return (
    <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-xl text-slate-100 flex items-center gap-2">
          <Plus className="h-5 w-5 text-emerald-400" />
          Add Reviews to Queue
        </CardTitle>
        <CardDescription className="text-slate-400">
          Select a profile to scrape reviews automatically, or add individual review links manually.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Profile and Reporter Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-slate-300 flex items-center gap-2">
              <Building className="h-4 w-4" />
              Select Profile ({profiles.length} available)
            </Label>
            <Select value={selectedProfile} onValueChange={(value) => setSelectedProfile(value)}>
              <SelectTrigger className="bg-slate-800/50 border-slate-600/50 text-slate-200">
                <SelectValue placeholder="Choose a business profile" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                {/* Search input for profiles */}
                <div className="relative px-3 pt-2">
                  <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search profiles..."
                    value={profileSearch}
                    onChange={(e) => setProfileSearch(e.target.value)}
                    className="pl-8 bg-slate-700 border-slate-600 text-slate-200"
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                </div>

                {/* Scrollable profile list */}
                <div className="max-h-[300px] overflow-y-auto">
                  {profiles
                    .filter(
                      (profile) =>
                        profile.name?.toLowerCase().includes(debouncedProfileSearch.toLowerCase()) ||
                        profile.location?.toLowerCase().includes(debouncedProfileSearch.toLowerCase()),
                    )
                    .map((profile) => (
                      <SelectItem key={profile.id} value={profile.id!}>
                        <div className="flex items-center gap-2">
                          {profile.name}
                          {profile.isVerified && <span className="text-emerald-400">✓</span>}
                          <Badge variant="outline" className="text-xs bg-slate-700 text-slate-300">
                            {profile.location}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                </div>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-300 flex items-center gap-2">
              <UserIcon className="h-4 w-4" />
              Select Reporter ({users.length} available)
            </Label>
            <Select value={reporter} onValueChange={(value) => setReporter(value)}>
              <SelectTrigger className="bg-slate-800/50 border-slate-600/50 text-slate-200">
                <SelectValue placeholder="Choose a reporter" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                {/* Search input for reporters */}
                <div className="relative px-3 pt-2">
                  <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search reporters..."
                    value={reporterSearch}
                    onChange={(e) => setReporterSearch(e.target.value)}
                    className="pl-8 bg-slate-700 border-slate-600 text-slate-200"
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                </div>

                {/* Scrollable reporter list */}
                <div className="max-h-[300px] overflow-y-auto">
                  {users
                    .filter(
                      (user) =>
                        user.name?.toLowerCase().includes(debouncedReporterSearch.toLowerCase()) ||
                        user.email.toLowerCase().includes(debouncedReporterSearch.toLowerCase()),
                    )
                    .map((user) => (
                      <SelectItem key={user.uid} value={user.uid}>
                        <div className="flex flex-col">
                          <span className="text-slate-200">{user.name || user.email}</span>
                          {user.name && <span className="text-xs text-slate-400">{user.email}</span>}
                        </div>
                      </SelectItem>
                    ))}
                </div>
              </SelectContent>
            </Select>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Review previews are fetched by this application and are added to the Supabase queue only after you confirm.
        </p>

        {/* Scrape Count and Price */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-slate-300 flex items-center gap-2">
              <Hash className="h-4 w-4" />
              Number of Reviews to Scrape
            </Label>
            <div className="flex gap-2">
              <Input
                type="number"
                value={scrapeCount}
                onChange={(e) => setScrapeCount(Number(e.target.value) || 0)}
                placeholder="0 = skip scraping"
                className="bg-slate-800/50 border-slate-600/50 text-slate-200 flex-1"
                min="0"
                max="50"
                disabled={!isProfileSelected}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleScrapePreview}
                disabled={!canBulkPreview()}
                aria-label="Preview scraped reviews"
                title="Preview scraped reviews"
                className="bg-slate-700/50 border-slate-600/50 text-slate-300 hover:bg-slate-600/50"
              >
                {isScrapingPreview ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-slate-500">Set to 0 to skip automatic scraping</p>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-300 flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Price per Review
            </Label>
            <Input
              type="number"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value) || 0)}
              className="bg-slate-800/50 border-slate-600/50 text-slate-200"
              min="0"
              step="0.01"
              disabled={!isProfileSelected}
            />
          </div>
        </div>

        {/* Manual Review Links */}
        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            To load review comments, set the scrape count above and preview, or paste review links and click Preview Links.
            Comments appear after a preview succeeds.
          </p>
          <div className="flex items-center justify-between">
            <Label className="text-slate-300 flex items-center gap-2">
              <LinkIcon className="h-4 w-4" />
              Review Links
            </Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handlePreviewLinks}
                disabled={!hasValidLinksForPreview() || isPreviewingLinks || !isProfileSelected}
                className="bg-blue-600/20 border-blue-500/30 text-blue-400 hover:bg-blue-600/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPreviewingLinks ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-1" />
                ) : (
                  <Eye className="h-4 w-4 mr-1" />
                )}
                Preview Links
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addReviewLink}
                className="bg-slate-700/50 border-slate-600/50 text-slate-300 hover:bg-slate-600/50"
                disabled={!isProfileSelected}
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Link
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            {reviewLinks.map((link, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="flex-1 relative">
                  <Input
                    type="url"
                    value={link}
                    onChange={(e) => {
                      handleLinkChange(index, e.target.value)
                    }}
                    onPaste={(e) => {
                      e.preventDefault()
                      const pastedValue = e.clipboardData.getData("text")
                      if (pastedValue) {
                        const changed = handleLinkChange(index, pastedValue)
                        if (changed) {
                          handleLinkPaste(index, pastedValue)
                        }
                      }
                    }}
                    placeholder={isProfileSelected ? "https://maps.app.goo.gl/..." : "Select a profile to add links"}
                    className={`bg-slate-800/50 border-slate-600/50 text-slate-200 pr-10 ${
                      !isProfileSelected ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                    disabled={!isProfileSelected}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {isFetchingPreviews.has(link) ? (
                      <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                    ) : reviewPreviews[link] ? (
                      <Eye className="h-4 w-4 text-emerald-400" />
                    ) : previewErrors[link] ? (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <AlertTriangle className="h-4 w-4 text-yellow-400" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{previewErrors[link]}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ) : null}
                  </div>
                </div>
                {reviewLinks.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeReviewLink(index)}
                    className="bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                    disabled={!isProfileSelected}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Enhanced Scraping Progress */}
        {(isScrapingPreview || isPreviewingLinks) && (
          <div className="space-y-4">
            <Separator className="bg-slate-700/50" />
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
                <span className="text-slate-200 font-medium">
                  {isPreviewingLinks ? "Previewing Links" : "Direct Scraping"}
                </span>
              </div>
              {(scrapingProgress > 0 || linkPreviewProgress > 0) && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">
                      {isPreviewingLinks ? "Fetching link previews..." : scrapingStep || "Processing..."}
                    </span>
                    <span className="text-slate-300">
                      {isPreviewingLinks ? Math.round(linkPreviewProgress) : scrapingProgress}%
                    </span>
                  </div>
                  <Progress value={isPreviewingLinks ? linkPreviewProgress : scrapingProgress} className="h-2" />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Enhanced Preview Section */}
        {!isScrapingPreview &&
          !isPreviewingLinks &&
          (scrapedReviews.length > 0 || Object.keys(reviewPreviews).length > 0) && (
            <div className="space-y-4">
              <Separator className="bg-slate-700/50" />
              <div>
                <h3 className="text-lg font-semibold text-slate-200 mb-3 flex items-center gap-2">
                  <Eye className="h-5 w-5 text-emerald-400" />
                  Preview ({totalItemsToAdd} items)
                </h3>

                {/* Scraped Reviews Preview */}
                {scrapedReviews.length > 0 && (
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                        Bulk Scraped: {scrapedReviews.length} reviews
                      </Badge>
                    </div>
                    <div className="max-h-60 overflow-y-auto space-y-3 p-4 bg-slate-800/30 rounded-lg border border-slate-700/50">
                      {scrapedReviews.map((review, index) => (
                        <div key={index} className="p-3 bg-slate-700/30 rounded-md border border-slate-600/30">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-medium text-slate-300">{review.reviewerName}</span>
                            <Badge
                              variant="outline"
                              className="text-xs bg-blue-500/10 text-blue-400 border-blue-500/30"
                            >
                              {review.starRating} ⭐
                            </Badge>
                            {review.hasOwnerResponse && (
                              <Badge
                                variant="outline"
                                className="text-xs bg-amber-500/10 text-amber-400 border-amber-500/30"
                              >
                                Owner Replied
                              </Badge>
                            )}
                          </div>
                          <p className="text-slate-400 text-sm mb-2 whitespace-pre-wrap line-clamp-3">
                            {review.reviewText}
                          </p>
                          {review.ratings && Object.keys(review.ratings).length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {Object.entries(review.ratings)
                                .slice(0, 3)
                                .map(([key, value]) => (
                                  <Badge
                                    key={key}
                                    variant="outline"
                                    className="text-xs bg-purple-500/10 text-purple-400 border-purple-500/30"
                                  >
                                    {key}: {value}
                                  </Badge>
                                ))}
                              {Object.keys(review.ratings).length > 3 && (
                                <Badge variant="outline" className="text-xs bg-slate-500/10 text-slate-400">
                                  +{Object.keys(review.ratings).length - 3} more
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Individual Links Preview */}
                {Object.keys(reviewPreviews).length > 0 && (
                  <div>
                    <Badge variant="secondary" className="bg-blue-500/10 text-blue-400 border-blue-500/20 mb-2">
                      Manual Links: {Object.keys(reviewPreviews).length} reviews
                    </Badge>
                    <div className="max-h-60 overflow-y-auto space-y-3 p-4 bg-slate-800/30 rounded-lg border border-slate-700/50">
                      {Object.entries(reviewPreviews).map(([link, review]) => (
                        <div key={link} className="p-3 bg-slate-700/30 rounded-md border border-slate-600/30">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-medium text-slate-300">{review.reviewerName}</span>
                            <Badge
                              variant="outline"
                              className="text-xs bg-blue-500/10 text-blue-400 border-blue-500/30"
                            >
                              {review.starRating} ⭐
                            </Badge>
                            {review.hasOwnerResponse && (
                              <Badge
                                variant="outline"
                                className="text-xs bg-amber-500/10 text-amber-400 border-amber-500/30"
                              >
                                Owner Replied
                              </Badge>
                            )}
                          </div>
                          <p className="text-slate-400 text-sm whitespace-pre-wrap line-clamp-3">{review.reviewText}</p>
                          <div className="mt-2">
                            <p className="text-xs text-slate-500 truncate">{link}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        {/* Summary and Action */}
        <div className="flex items-center justify-between p-4 bg-slate-800/30 rounded-lg border border-slate-700/50">
          <div className="text-sm text-slate-300">
            <p>
              <span className="font-medium">Total Items:</span> {totalItemsToAdd}
            </p>
            <p>
              <span className="font-medium">Total Value:</span>{" "}
              <span className="text-emerald-400">${totalValue.toFixed(2)}</span>
            </p>
          </div>
          <Button
            onClick={handleImportToQueue}
            disabled={!canImport()}
            size="lg"
            className="bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Importing {totalItemsToAdd} reviews...
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" />
                Import {totalItemsToAdd} Reviews to Queue
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
