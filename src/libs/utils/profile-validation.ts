import { z } from "zod";

export const profileSchema = z.object({
  url: z.string().url(),
  clientEmail: z.string().email().optional().or(z.literal("")),
  whatsappNumber: z.string().optional().or(z.literal("")),
});


export function validateProfileUrl(url: string): boolean {
  if (!url) return false

  try {
    const urlObj = new URL(url)
    if (urlObj.protocol !== "https:" || urlObj.username || urlObj.password) return false

    // Check for valid Google Maps domains
    const validDomains = ["maps.google.com", "www.google.com", "google.com", "maps.app.goo.gl"]

    const isValidDomain = validDomains.includes(urlObj.hostname)

    if (!isValidDomain) return false

    // Check for required path patterns
    const validPatterns = [
      "/maps/place/", // Standard place URLs
      "/contrib/", // User profile URLs
      "/maps/contrib/", // Alternative user profile URLs
    ]

    // For shortened URLs, just check the domain
    if (urlObj.hostname === "maps.app.goo.gl") {
      return true
    }

    // For other domains, check the path patterns
    return validPatterns.some((pattern) => url.includes(pattern))
  } catch {
    return false
  }
}

export function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  } catch {
    return "Invalid date"
  }
}

export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M"
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K"
  }
  return num.toString()
}

export function getStatusColor(status: string): string {
  switch (status) {
    case "active":
      return "bg-green-500/20 text-green-400"
    case "inactive":
      return "bg-gray-500/20 text-gray-400"
    case "suspended":
      return "bg-red-500/20 text-red-400"
    default:
      return "bg-gray-500/20 text-gray-400"
  }
}

export function getContributionLevelColor(level: string): string {
  if (!level) return "text-gray-400"

  if (level.toLowerCase().includes("local guide")) {
    return "text-blue-400"
  }

  return "text-purple-400"
}
