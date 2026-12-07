import { NextResponse } from "next/server"
import { launchPuppeteerBrowser } from "@/src/libs/utils/puppeteer-browser"
import { validateProfileUrl } from "@/src/libs/utils/profile-validation"

export const maxDuration = 300

interface Review {
  businessName: string
  reviewerName: string
  reviewText: string
  ratings?: Record<string, string>
  reviewUrl: string
  hasOwnerResponse: boolean
  starRating: number
}

async function scrapeLowestRatedReviews(profileUrl: string, reviewCount: number): Promise<Review[]> {
  let browser = null
  console.log("Starting scrapeLowestRatedReviews function...")
  try {
browser = await launchPuppeteerBrowser()
console.log("Puppeteer browser launched.")

    const page = await browser.newPage()
    await page.setExtraHTTPHeaders({
      "Accept-Language": "en-US,en;q=0.9",
    })
    await page.emulateTimezone("America/New_York")

    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    )
    await page.setViewport({ width: 1366, height: 768 })
    console.log("Browser page created and configured.")

    await page.goto(profileUrl, { waitUntil: "networkidle2", timeout: 40000 })
    console.log("Navigated to Google Maps profile.")

    if (page.url().includes("consent.google.com")) {
      console.log("Consent page detected. Attempting to accept...")
      try {
        const acceptButtonSelector = 'form[action*="save"] button'
        await page.waitForSelector(acceptButtonSelector, { timeout: 8000, visible: true })
        await page.click(acceptButtonSelector)
        console.log("Clicked consent button. Waiting for navigation...")
        await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 10000 })
      } catch (error) {
        console.error("Could not find or click consent button:", error)
      }
    }

    const businessName = await page
      .evaluate(() => document.querySelector("h1")?.textContent?.trim() || "Unknown Business")
      .catch(() => "Unknown Business")
    console.log(`Business name found: ${businessName}`)

    console.log("Attempting to click the 'Reviews' tab...")
    const reviewsTabClicked = await page.evaluate(() => {
      const selectors = ['button[aria-label*="Reviews"]', 'button[data-tab-index="2"]', 'button[data-tab-index="1"]']
      for (const selector of selectors) {
        const button = document.querySelector(selector)
        if (button) {
          ;(button as HTMLElement).click()
          return true
        }
      }
      return false
    })

    const reviewContainerSelector = "div.jftiEf[data-review-id]"
    const sortButtonSelectors = [
      'button[aria-label*="Sort" i]',
      'button.HQzyZ[aria-label*="rating" i]',
      'button[aria-label*="rating" i]',
      'div.m6QErb.Hk4XGb.XiKgde.tLjsW button.HQzyZ:nth-of-type(2)',
    ]
    const filterButtonSelectors = [
      'button.HQzyZ[aria-label="Google"]',
      'button[aria-label*="All reviews"]',
      'button[aria-label*="Filter"]',
    ]
    let lowestRatingApplied = false

    if (reviewsTabClicked) {
      console.log("Reviews tab clicked. Waiting for reviews section to load...")
      try {
        const combinedSelectors = [...sortButtonSelectors, reviewContainerSelector].join(", ")
        await page.waitForSelector(combinedSelectors, { timeout: 15000 })
      } catch (e) {
        console.log("Reviews section did not load after clicking tab.")
        return []
      }
    } else {
      console.log("Could not find Reviews tab, assuming we are on the reviews page.")
    }

    // Attempt to apply Google-only filter
    let filterApplied = false
    for (const selector of filterButtonSelectors) {
      const button = await page.$(selector)
      if (button) {
        try {
          await button.click()
          const menuSelector = 'div[role="menu"]'
          await page.waitForSelector(menuSelector, { timeout: 5000 })
          const clicked = await page.evaluate(() => {
            const menu = document.querySelector('div[role="menu"]')
            if (!menu) return false
            const items = Array.from(menu.querySelectorAll('[role^="menuitem"]'))
            for (const item of items) {
              const label = item.getAttribute('aria-label') || item.textContent || ''
              if (/google/i.test(label)) {
                ;(item as HTMLElement).click()
                return true
              }
            }
            return false
          })
          if (clicked) {
            filterApplied = true
            await page.waitForNetworkIdle({ idleTime: 1000, timeout: 15000 })
            break
          }
        } catch (e) {
          // try next selector
        }
      }
    }
    if (filterApplied) {
      console.log('Applied Google-only filter.')
    } else {
      console.log('Could not apply Google-only filter.')
    }

    // Attempt to sort by lowest rating
    try {
      let sortClicked = false

      // Try predefined selectors first
      for (const selector of sortButtonSelectors) {
        sortClicked = await page
          .$eval(
            selector,
            (el) => {
              ;(el as HTMLElement).click()
              return true
            },
          )
          .catch(() => false)
        if (sortClicked) break
      }

      // Fallback: look for the second HQzyZ button (usually the sort button)
      if (!sortClicked) {
        sortClicked = await page.evaluate(() => {
          const buttons = Array.from(document.querySelectorAll<HTMLElement>('button.HQzyZ'))
          for (const btn of buttons) {
            const label = (btn.getAttribute('aria-label') || '').toLowerCase()
            if (!/google/.test(label) && !/all/.test(label)) {
              btn.click()
              return true
            }
          }
          if (buttons.length > 1) {
            buttons[1].click()
            return true
          }
          return false
        })
      }

      if (sortClicked) {
        console.log("Sort button found. Clicking it...")
        console.log("Sort button clicked, waiting for menu")
        const menuSelector = 'div[role="menu"]'
        await page.waitForSelector(menuSelector, { timeout: 5000 })

        const lowestRatingClicked = await page.evaluate(() => {
          const menu = document.querySelector('div[role="menu"]')
          if (!menu) return false
          const byDataSortId = menu.querySelector('[data-sort-id="3"]')
          if (byDataSortId) {
            ;(byDataSortId as HTMLElement).click()
            return true
          }
          const labels = ["Lowest rating", "Niedrigste Bewertung", "Most critical"]
          const buttons = Array.from(menu.querySelectorAll('[role^="menuitem"]'))
          for (const btn of buttons) {
            const label = btn.getAttribute("aria-label") || btn.textContent || ""
            if (labels.some((l) => label.toLowerCase().includes(l.toLowerCase()))) {
              ;(btn as HTMLElement).click()
              return true
            }
          }
          return false
        })

        if (lowestRatingClicked) {
          lowestRatingApplied = true
          console.log("Lowest rating option clicked. Waiting for reviews to re-sort...")
          await page.waitForNetworkIdle({ idleTime: 1000, timeout: 15000 })
        } else {
          console.log("Could not find lowest rating option, proceeding with default sort.")
        }
      } else {
        console.log("Sort button not found or failed to interact with it. Proceeding without sorting.")
      }
    } catch (error) {
      console.log("Sort button not found or failed to interact with it. Proceeding without sorting.")
    }

    try {
      console.log("Waiting for review containers to be present before scrolling...")
      await page.waitForSelector(reviewContainerSelector, { timeout: 20000 })
      console.log("Review containers are present.")
    } catch (e) {
      console.error("No reviews found after waiting for Google Maps.", e instanceof Error ? e.name : "Unknown error")
      return []
    }

    const scrollableDivSelector = ".m6QErb.DxyBCb"
    let scrollAttempts = 0
    const maxScrollAttempts = 100
    const targetReviewCount = lowestRatingApplied ? reviewCount : Math.max(reviewCount, 10)

    console.log(`Starting to scroll to find up to ${targetReviewCount} reviews...`)
    while (scrollAttempts < maxScrollAttempts) {
      const reviewCountOnPage = await page.evaluate(
        (selector) => document.querySelectorAll(selector).length,
        reviewContainerSelector,
      )

      if (reviewCountOnPage >= targetReviewCount) {
        console.log(`Found ${reviewCountOnPage} reviews, which meets the requirement of ${targetReviewCount}.`)
        break
      }

      const previousCount = reviewCountOnPage
      await page.evaluate((selector) => {
        const element = document.querySelector(selector)
        if (element) {
          element.scrollTop = element.scrollHeight
        } else {
          window.scrollTo(0, document.body.scrollHeight)
        }
      }, scrollableDivSelector)

      try {
        await page.waitForFunction(
          (selector, count) => document.querySelectorAll(selector).length > count,
          { timeout: 5000 },
          reviewContainerSelector,
          previousCount,
        )
      } catch (e) {
        console.log(`Scroll attempt ${scrollAttempts + 1}: No new reviews loaded.`)
        break
      }

      const newCount = await page.evaluate(
        (selector) => document.querySelectorAll(selector).length,
        reviewContainerSelector,
      )
      console.log(`Scroll attempt ${scrollAttempts + 1}: Review count increased from ${previousCount} to ${newCount}.`)
      scrollAttempts++
    }

    const allReviewElements = await page.$$(reviewContainerSelector)
    if (allReviewElements.length === 0) {
      console.log("No review elements found to process.")
      return []
    }

    const reviews: Review[] = []
    const maxReviewsToProcess = Math.min(allReviewElements.length, targetReviewCount)

    for (let i = 0; i < maxReviewsToProcess; i++) {
      console.log(`Processing review #${i + 1}...`)
      try {
        const reviewElement = allReviewElements[i]

        const starRatingEl = await reviewElement.$(".kvMYJc")
        let starRating = 0
        if (starRatingEl) {
          const ariaLabel = await starRatingEl.evaluate((el) => el.getAttribute("aria-label"))
          if (ariaLabel) {
            const match = ariaLabel.match(/\d+/)
            if (match) starRating = Number.parseInt(match[0], 10)
          }
        }

        if (starRating === 0) {
          try {
            const textRatingEl = await reviewElement.$(".fzvQIb")
            if (textRatingEl) {
              const textContent = await textRatingEl.evaluate((el) => el.textContent || "")
              const match = textContent.match(/(\d(?:\.\d)?)\s*\/\s*5/)
              if (match) starRating = parseFloat(match[1])
            }
          } catch (e) {
            // ignore
          }
        }

        // Skip non-Google reviews (e.g., Tripadvisor)
        const isExternal = await reviewElement.evaluate((el) => {
          const span = el.querySelector('.xRkPPb .qmhsmd') as HTMLElement | null
          if (span) {
            const text = span.textContent || ''
            if (/tripadvisor/i.test(text)) return true
            const img = span.querySelector('img')
            if (img && img.src.includes('travel-hotels')) return true
          }
          return false
        })
        if (isExternal) {
          console.log('Skipping non-Google review')
          continue
        }

        if (starRating >= 4 && lowestRatingApplied) {
          console.log("Found a 4-star or higher review after sorting. Stopping.")
          break
        }

        try {
          const moreButton = await reviewElement.$("button.w8nwRe")
          if (moreButton) {
            await moreButton.click({ delay: 50 })
            await new Promise((resolve) => setTimeout(resolve, 200))
          }
        } catch (e) {
          // Ignore
        }

        try {
          const originalButton = await reviewElement.$('button.WOKzJe[aria-checked="true"]')
          if (originalButton) {
            await originalButton.click({ delay: 50 })
            await new Promise((resolve) => setTimeout(resolve, 300))
          }
        } catch (e) {
          // Ignore
        }

        const reviewerName = await reviewElement
          .$eval(".d4r55", (el) => el.textContent?.trim())
          .catch(() => "Unknown Reviewer")

        let mainReviewText = ""
        try {
          const reviewTextEl = await reviewElement.$(".wiI7pd")
          if (reviewTextEl) {
            mainReviewText = (await reviewTextEl.evaluate((el) => el.textContent?.trim())) || ""
          }
        } catch (e) {
          // Ignore
        }

        let additionalInfoText = ""
        const ratings: Record<string, string> = {}

        try {
          const metadataContainer = await reviewElement.$('div[jslog="127691"]')
          if (metadataContainer) {
            const ratingItems = await metadataContainer.$$('div[jslog^="126926"]')
            for (const item of ratingItems) {
              const itemData = await item.evaluate((el) => {
                const allText = el.textContent?.trim() || ""

                const boldElements = el.querySelectorAll('span[style*="font-weight: bold"], b')

                if (boldElements.length > 0) {
                  const label = boldElements[0].textContent?.trim()
                  if (label) {
                    let value = allText.replace(label, "").trim()
                    value = value.replace(/^[:：\s]+/, "").trim()
                    if (value) {
                      return { label: label.replace(/[:：]+$/, ""), value }
                    }
                  }
                }

                if (allText.includes(":")) {
                  const parts = allText.split(":")
                  if (parts.length >= 2) {
                    const label = parts[0].trim()
                    const value = parts.slice(1).join(":").trim()
                    if (label && value) {
                      return { label, value }
                    }
                  }
                }

                const patterns = [
                  /^(Service|Meal type|Food|Atmosphere|Price)\s*[:：]?\s*(.+)$/i,
                  /^(.+?)\s*[:：]\s*(\d+)$/,
                ]

                for (const pattern of patterns) {
                  const match = allText.match(pattern)
                  if (match && match[1] && match[2]) {
                    return { label: match[1].trim(), value: match[2].trim() }
                  }
                }

                if (allText && !allText.match(/^\d+$/) && allText.length > 1) {
                  return { raw: allText }
                }

                return null
              })

              if (itemData?.label && itemData?.value) {
                ratings[itemData.label] = itemData.value
              } else if (itemData?.raw) {
                if (additionalInfoText && !additionalInfoText.includes(itemData.raw)) {
                  additionalInfoText += "\n"
                }
                if (!additionalInfoText.includes(itemData.raw)) {
                  additionalInfoText += itemData.raw
                }
              }
            }

            console.log(`Extracted ratings for review ${i + 1}.`)
          }
        } catch (e) {
          console.error(`Could not extract metadata for review ${i + 1}.`, e instanceof Error ? e.name : "Unknown error")
        }

        let reviewTextContent = mainReviewText

        if (Object.keys(ratings).length > 0) {
          const ratingsText = Object.entries(ratings)
            .map(([key, value]) => `${key}: ${value}`)
            .join("\n")

          if (reviewTextContent) {
            reviewTextContent += "\n" + ratingsText
          } else {
            reviewTextContent = ratingsText
          }
        }

        if (additionalInfoText && !reviewTextContent.includes(additionalInfoText)) {
          if (reviewTextContent) {
            reviewTextContent += "\n" + additionalInfoText
          } else {
            reviewTextContent = additionalInfoText
          }
        }

        if (!reviewTextContent) {
          if (starRatingEl) {
            const ariaLabel = await starRatingEl.evaluate((el) => el.getAttribute("aria-label"))
            if (ariaLabel) {
              if (ariaLabel.includes("1 star")) {
                reviewTextContent = "Es handelt sich um eine 1-Stern-Bewertung ohne Begründung."
              } else if (ariaLabel.includes("2 stars")) {
                reviewTextContent = "Es handelt sich um eine 2-Sterne-Bewertung ohne Begründung."
              } else {
                const starCount = ariaLabel.match(/\d+/)?.[0] || "eine"
                reviewTextContent = `Es handelt sich um eine ${starCount}-Sterne-Bewertung ohne Begründung.`
              }
            } else {
              reviewTextContent = "Es handelt sich um eine Bewertung ohne Begründung."
            }
          } else {
            reviewTextContent = "Review with no written comment - ratings only."
          }
        }

        let reviewUrl = profileUrl
        try {
          const actionButton = await reviewElement.$(".PP3Y3d")
          if (actionButton) {
            await actionButton.click({ delay: 50 })
            await new Promise((resolve) => setTimeout(resolve, 500))

            const shareButton = await page.$('#action-menu div[data-index="0"]')
            if (shareButton) {
              await shareButton.click()
              await new Promise((resolve) => setTimeout(resolve, 500))

              const urlInput = await page.$("input.vrsrZe")
              if (urlInput) {
                reviewUrl = await urlInput.evaluate((input) => (input as HTMLInputElement).value)
              }

              const closeButton = await page.$('div.hdeJwf button[aria-label="Close"]')
              if (closeButton) {
                await closeButton.click()
                await new Promise((resolve) => setTimeout(resolve, 300))
              }
            }
          }
        } catch (e) {
          console.log(`Could not get individual URL for review ${i + 1}, using profile URL`)
        }

        const hasOwnerResponse = await reviewElement
          .$(".CDe7pd")
          .then((el) => !!el)
          .catch(() => false)

        reviews.push({
          businessName,
          reviewerName: reviewerName || "Anonymous",
          reviewText: reviewTextContent,
          ratings: Object.keys(ratings).length > 0 ? ratings : undefined,
          reviewUrl,
          hasOwnerResponse,
          starRating,
        })

        console.log(`Successfully processed review #${i + 1}`)
      } catch (e) {
        console.error(`Error processing review #${i + 1}:`, e instanceof Error ? e.message : e)
        continue
      }
    }

    console.log(`Completed scraping. Found ${reviews.length} reviews.`)
    if (!lowestRatingApplied) {
      return reviews.sort((a, b) => a.starRating - b.starRating).slice(0, reviewCount)
    }
    return reviews
  } catch (error) {
    console.error("Error in scrapeLowestRatedReviews:", error)
    throw error
  } finally {
    if (browser) {
      await browser.close()
      console.log("Browser closed.")
    }
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const profileUrl = searchParams.get("url")
  const reviewCount = Number.parseInt(searchParams.get("count") || "10", 10)

  if (!profileUrl || !validateProfileUrl(profileUrl)) {
    return NextResponse.json({ success: false, message: "A valid Google Maps profile URL is required" }, { status: 400 })
  }

  if (reviewCount <= 0 || reviewCount > 350) {
    return NextResponse.json({ success: false, message: "Review count must be between 1 and 350" }, { status: 400 })
  }

  try {
    const reviews = await scrapeLowestRatedReviews(profileUrl, reviewCount)
    return NextResponse.json({ success: true, reviews })
  } catch (error) {
    console.error("Failed to scrape Google reviews:", error instanceof Error ? error.name : "Unknown error")
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred"
    return NextResponse.json({ success: false, message: `Failed to scrape reviews: ${errorMessage}` }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const body = await request.json()
  const profileUrl = body.profileUrl
  const reviewCount = Number.parseInt(body.reviewCount || "10", 10)

  if (typeof profileUrl !== "string" || !validateProfileUrl(profileUrl)) {
    return NextResponse.json({ success: false, message: "A valid Google Maps profile URL is required" }, { status: 400 })
  }

  if (reviewCount <= 0 || reviewCount > 350) {
    return NextResponse.json(
      {
        success: false,
        message: "Review count must be between 1 and 350",
      },
      { status: 400 },
    )
  }

  try {
    const reviews = await scrapeLowestRatedReviews(profileUrl, reviewCount)
    return NextResponse.json({
      success: true,
      reviews,
      metadata: {
        requestedCount: reviewCount,
        actualCount: reviews.length,
        profileUrl,
      },
    })
  } catch (error) {
    console.error("Failed to scrape Google reviews:", error instanceof Error ? error.name : "Unknown error")
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred"
    return NextResponse.json(
      {
        success: false,
        message: `Failed to scrape reviews: ${errorMessage}`,
      },
      { status: 500 },
    )
  }
}
