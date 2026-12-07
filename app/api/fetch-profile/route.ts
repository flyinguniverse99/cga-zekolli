import { NextResponse } from "next/server"
import { launchPuppeteerBrowser } from "@/src/libs/utils/puppeteer-browser"

export const runtime = "nodejs"
export const maxDuration = 60

// Helper function to validate and normalize Google Maps URLs
function validateAndNormalizeGoogleMapsUrl(url: string): { isValid: boolean; normalizedUrl?: string; error?: string } {
  try {
    const urlObj = new URL(url)
    const validDomains = ["maps.google.com", "www.google.com", "google.com", "maps.app.goo.gl"]
    const isValidDomain =
      urlObj.protocol === "https:" &&
      !urlObj.username &&
      !urlObj.password &&
      validDomains.includes(urlObj.hostname)

    if (!isValidDomain) {
      return {
        isValid: false,
        error: "URL must be from Google Maps (maps.google.com, google.com/maps, or maps.app.goo.gl)",
      }
    }

    const validPatterns = ["/maps/place/", "/contrib/", "/maps/contrib/", "maps.app.goo.gl"]
    const hasValidPattern =
      validPatterns.some((pattern) => url.includes(pattern) || urlObj.hostname.includes("maps.app.goo.gl"))

    if (!hasValidPattern) {
      return { isValid: false, error: "URL must be a Google Maps place or profile URL" }
    }

    return { isValid: true, normalizedUrl: url }
  } catch (error) {
    return { isValid: false, error: "Invalid URL format" }
  }
}

// Helper function to extract a unique identifier from the profile data
function generateProfileIdentifier(profileData: any): string {
  if (!profileData.isUserProfile && profileData.name && profileData.location) {
    return `business_${profileData.name.toLowerCase().replace(/\s+/g, "_")}_${profileData.location
      .toLowerCase()
      .replace(/\s+/g, "_")}`
  }
  if (profileData.isUserProfile && profileData.name) {
    const level = profileData.contributionLevel || "user"
    return `user_${profileData.name.toLowerCase().replace(/\s+/g, "_")}_${level.toLowerCase().replace(/\s+/g, "_")}`
  }
  return `profile_${profileData.name.toLowerCase().replace(/\s+/g, "_")}`
}

// Server-side function to fetch Google profile data using Puppeteer
async function fetchGoogleProfileData(profileUrl: string) {
  let browser = null
  console.log("Starting to fetch Google profile data...")

  try {
    browser = await launchPuppeteerBrowser()

    const page = await browser.newPage()
    await page.setExtraHTTPHeaders({
        'Accept-Language': 'en-US,en;q=0.9'
    });
    await page.emulateTimezone('America/New_York');
    
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    )
    await page.setViewport({ width: 1366, height: 768 })

    await page.goto(profileUrl, { waitUntil: "domcontentloaded", timeout: 25000 })
    
    // Check for consent page and accept it
    if (page.url().includes("consent.google.com")) {
        console.log("Consent page detected. Attempting to accept...");
        
        const acceptButtonSelector = 'form[action*="save"] button';
        
        await page.waitForSelector(acceptButtonSelector, { timeout: 5000 });
        
        await page.evaluate(() => {
          const buttons = document.querySelectorAll('form[action*="save"] button');
          if(buttons.length > 0) {
            // Click the "Accept all" button, which is usually the last one
            (buttons[buttons.length - 1] as HTMLElement).click();
          }
        });

        console.log("Clicked 'Accept all'. Waiting for navigation...");
        await page.waitForNavigation({ waitUntil: "domcontentloaded" });
    }


    const finalUrl = page.url()
    console.log(`Final URL after redirects: ${finalUrl}`)

    console.log("Waiting for primary content selectors...")
    await page.waitForSelector(".DUwDvf, .x3AX1-LfntMc-header-title, .fontHeadlineSmall, h1", { timeout: 10000 })
    console.log("Primary content loaded.")

    const profileData = await page.evaluate(() => {
      const extractText = (selectors: string[]) => {
        for (const selector of selectors) {
          const element = document.querySelector(selector)
          if (element && element.textContent) {
            return element.textContent.trim()
          }
        }
        return ""
      }

      const extractAttribute = (selectors: string[], attribute: string) => {
        for (const selector of selectors) {
          const element = document.querySelector(selector)
          if (element && element.hasAttribute(attribute)) {
            return element.getAttribute(attribute)
          }
        }
        return ""
      }

      const nameSelectors = [".DUwDvf", ".x3AX1-LfntMc-header-title", ".fontHeadlineSmall", "h1", "[data-value='title']"]
      const name = extractText(nameSelectors)

      if (!name) {
        console.error("Critical error: Profile name could not be extracted.")
        return null
      }

      const imageSelectors = [".aoRNLd img", ".U39Pmb img", ".ZKCDEc img", "img[src*='googleusercontent']"]
      const profileImage = (document.querySelector(imageSelectors.join(",")) as HTMLImageElement)?.src || ""

      const bioSelectors = [".PYvSYb", ".WeS02d", ".fontBodyMedium"]
      const bio = extractText(bioSelectors)

      const locationSelectors = [
        ".Io6YTe.fontBodyMedium.kR99db.fdkmkc",
        ".Io6YTe",
        "[data-item-id='address'] .fontBodyMedium",
        ".rogA2c .fontBodyMedium",
      ]
      const location = extractText(locationSelectors)

      const categorySelectors = [".DkEaL", ".YhemCb", ".fontBodyMedium"]
      let category = ""
      for (const selector of categorySelectors) {
        const element = document.querySelector(selector)
        if (element && element.textContent && !element.textContent.includes("★")) {
          category = element.textContent.trim()
          break
        }
      }

      let rating = 0
      let reviewCount = 0

      const ratingSelectors = [".F7nice", ".ceNzKf", ".fontDisplayLarge"]
      for (const selector of ratingSelectors) {
        const ratingSection = document.querySelector(selector)
        if (ratingSection) {
          const ratingText = ratingSection.textContent || ""
          const ratingMatch = ratingText.match(/(\d+\.?\d*)/)
          if (ratingMatch) {
            rating = parseFloat(ratingMatch[1])
          }
          const reviewMatch = ratingText.match(/\((\d+(?:,\d+)*)\)/)
          if (reviewMatch) {
            reviewCount = parseInt(reviewMatch[1].replace(/,/g, ""), 10)
          }
          if (rating > 0 && reviewCount > 0) break
        }
      }

      if (reviewCount === 0) {
        const reviewButtonSelectors = [".GQjSyb", ".HHrUdb", "[data-value='reviews']", "button[jsaction*='reviews']"]
        for (const selector of reviewButtonSelectors) {
          const reviewButton = document.querySelector(selector)
          if (reviewButton && reviewButton.textContent) {
            const buttonText = reviewButton.textContent
            const reviewMatch = buttonText.match(/(\d+(?:,\d+)*)\s+reviews?/i)
            if (reviewMatch) {
              reviewCount = parseInt(reviewMatch[1].replace(/,/g, ""), 10)
              break
            }
          }
        }
      }
      
      const reviewBreakdown: { [key: string]: number } = {}
      const reviewRows = document.querySelectorAll(".BHOKXe, .wcldff")
      reviewRows.forEach((row) => {
        const starElement = row.querySelector(".yxmtmf, .kvMYJc")
        const countElement = row.querySelector(".oxIpGd, .z5jxId")

        if (starElement && countElement) {
          const stars = starElement.textContent?.trim()
          const ariaLabel = row.getAttribute("aria-label") || ""
          const countMatch = ariaLabel.match(/(\d+(?:,\d+)*)\s+reviews?/i)

          if (stars && countMatch) {
            const count = Number.parseInt(countMatch[1].replace(/,/g, ""), 10)
            reviewBreakdown[`${stars}_star`] = count
          }
        }
      })

      const phoneNumberSelectors = [
        '[data-item-id*="phone"] .Io6YTe',
        '[data-item-id="phone"] .fontBodyMedium',
        '.rogA2c [data-item-id*="phone"]',
      ]
      const phoneNumber = extractText(phoneNumberSelectors)

      const websiteSelectors = [
        '[data-item-id="authority"] .Io6YTe',
        '[data-item-id="authority"] .fontBodyMedium',
        '.rogA2c [data-item-id="authority"]',
      ]
      const website = extractText(websiteSelectors)

      const isUserProfile = !category && !rating && !phoneNumber && !website

      let userReviewCount = 0
      let contributionLevel = ""
      if (isUserProfile) {
        const userProfileSelectors = [".RfnDt", ".contrib-details", ".profile-contrib"]
        const userProfileText = extractText(userProfileSelectors)
        if (userProfileText) {
          if (userProfileText.includes("Local Guide")) {
            contributionLevel = "Local Guide"
          }
          const reviewMatch = userProfileText.match(/(\d+)\s+reviews?/i)
          if (reviewMatch) {
            userReviewCount = parseInt(reviewMatch[1], 10)
          }
        }
      }

      const verificationSelectors = [
        ".e2moi",
        ".verified-badge",
        "[aria-label*='verified']",
        "[aria-label*='Verified']",
      ]
      const isVerified = verificationSelectors.some((selector) => document.querySelector(selector))

      const priceLevelSelectors = [
        '[aria-label*="priced"]',
        '.mgr77e span[aria-label*="$"]',
        '[data-value="price_level"]',
      ]
      const priceLevel = extractAttribute(priceLevelSelectors, "aria-label") || extractText(priceLevelSelectors)

      const hoursSelectors = [".ZDu9vd", ".t39EBf", "[data-item-id*='hours']"]
      const hours = extractText(hoursSelectors)

      
      const photoCount = 0

      return {
        name,
        profileImage,
        isVerified,
        bio,
        location,
        reviewCount: isUserProfile ? userReviewCount : reviewCount,
        photoCount,
        contributionLevel,
        profileUrl: window.location.href,
        category,
        rating,
        priceLevel,
        phoneNumber,
        website,
        hours,
        isUserProfile,
        reviewBreakdown,
      }
    })

    if (!profileData) {
      throw new Error("Could not extract profile name or critical data from the page.")
    }

    const profileWithMetadata = { ...profileData, profileIdentifier: generateProfileIdentifier(profileData) }
    console.log("Successfully extracted Google Maps profile data.")
    return profileWithMetadata
  } catch (error) {
    console.error("Error fetching Google profile data:", error)
    if (browser) await browser.close()
    throw error
  } finally {
    if (browser) {
      await browser.close()
      console.log("Browser closed successfully.")
    }
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const profileUrl = searchParams.get("url")

    if (!profileUrl) {
      return NextResponse.json({ success: false, message: "Profile URL is required" }, { status: 400 })
    }

    const validation = validateAndNormalizeGoogleMapsUrl(profileUrl)
    if (!validation.isValid) {
      return NextResponse.json(
        { success: false, message: validation.error || "Invalid Google Maps URL" },
        { status: 400 },
      )
    }

    const profileData = await fetchGoogleProfileData(profileUrl)
    return NextResponse.json({ success: true, profileData })
  } catch (error) {
    console.error("Failed to process Google profile request:", error instanceof Error ? error.name : "Unknown error")
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch profile data",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const profileUrl = body.profileUrl

    if (!profileUrl) {
      return NextResponse.json({ success: false, message: "Profile URL is required" }, { status: 400 })
    }

    const validation = validateAndNormalizeGoogleMapsUrl(profileUrl)
    if (!validation.isValid) {
      return NextResponse.json(
        { success: false, message: validation.error || "Invalid Google Maps URL" },
        { status: 400 },
      )
    }

    const profileData = await fetchGoogleProfileData(validation.normalizedUrl || profileUrl)
    return NextResponse.json({ success: true, profileData })
  } catch (error) {
    console.error("Failed to process Google profile request:", error instanceof Error ? error.name : "Unknown error")
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch profile data",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
