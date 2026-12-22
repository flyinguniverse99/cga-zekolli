"use server"

export const runtime = "nodejs"
export const maxDuration = 300

import { revalidatePath } from "next/cache"
import { ReviewSchema, generateLegalText } from "@/libs/review"
import {
  saveReviewRemovalRequestToSupabase,
  updateReviewRequestStatusInSupabase,
  updateTrackingId,
} from "@/libs/supabase/data"
import { authorizeSupabaseUser } from "@/libs/supabase/server-auth"
import { launchPuppeteerBrowser } from "@/src/libs/utils/puppeteer-browser"

export async function submitReviewRemoval(
  formData: FormData | Record<string, any>,
  region: string,
  accessToken: string,
) {
  try {
    const { client: db } = await authorizeSupabaseUser(region, accessToken);

    const payload = formData instanceof FormData ? Object.fromEntries(formData) : formData

    const customTemplate = payload.customTemplate
    delete payload.customTemplate

    const skipGoogleFormFill = payload.skipGoogleFormFill !== undefined ? payload.skipGoogleFormFill : true
    delete payload.skipGoogleFormFill

    const processedPayload = {
      ...payload,
      headless: payload.headless === true || payload.headless === "true",
      price: payload.price ? Number(payload.price) : 0,
      reporter: payload.reporter ? String(payload.reporter) : "",
      trackingId: payload.trackingId ? String(payload.trackingId) : "",
    }

    const result = ReviewSchema.safeParse(processedPayload)

    if (!result.success) {
      console.error("Validation errors:", result.error.flatten())
      return {
        success: false,
        message: "Invalid data",
        errors: result.error.flatten(),
      }
    }

    const validData = result.data
    console.log("Validated data:", validData) // Debug log

    const legalText = customTemplate || (await generateLegalText(validData))

    if (!skipGoogleFormFill) {
      try {
        console.log("Google form auto-fill would happen here (currently disabled)")
      } catch (fillError) {
        console.error("Error with Google form automation:", fillError)
      }
    }

    try {
      const requestData = {
        reviewLink: validData.reviewLink,
        reviewer: validData.reviewer,
        reviewText: validData.reviewText,
        contactName: validData.contactName,
        contactEmail: validData.contactEmail,
        signature: validData.signature,
        companyName: validData.companyName,
        representedHolder: validData.representedHolder || "",
        headless: validData.headless || false,
        attempts: payload.attempts ? Number(payload.attempts) + 1 : 1,
        price: validData.price || 0,
        reporter: validData.reporter || "",
        profileId: validData.profileId || "",
        trackingId: validData.trackingId || "",
      }

      console.log("Saving review removal request in region:", region)

      await saveReviewRemovalRequestToSupabase(db, requestData)

      console.log(
        "Review removal request saved with price:",
        validData.price,
        "and reporter:",
        validData.reporter,
      )
    } catch (databaseError) {
      console.error("Error saving review request:", databaseError)
      return {
        success: false,
        message: "Failed to save to database",
      }
    }

    revalidatePath(`/${region}/form`)
    revalidatePath(`/${region}/queue`)
    revalidatePath(`/${region}/history`)

    return {
      success: true,
      message: skipGoogleFormFill
        ? "Review removal request saved successfully. Use the copy buttons to manually fill Google's form."
        : "Review removal request submitted successfully",
    }
  } catch (error) {
    console.error("Error submitting review removal request:", error)
    return {
      success: false,
      message: error instanceof Error ? error.message : "An unknown error occurred",
    }
  }
}

export async function checkReviewStatus(
  requestId: string,
  reviewLink: string,
  region: string,
  accessToken: string,
) {
  let browser: Awaited<ReturnType<typeof launchPuppeteerBrowser>> | null = null

  try {
    const { client: db } = await authorizeSupabaseUser(region, accessToken, "admin")

    if (!/^https?:\/\//i.test(reviewLink)) {
      return {
        success: false,
        status: "PENDING" as const,
        message: "Review link is invalid; status could not be verified.",
      }
    }

    browser = await launchPuppeteerBrowser()
    const page = await browser.newPage()

    await page.setExtraHTTPHeaders({ "Accept-Language": "de-DE,de;q=0.9,en-US;q=0.8,en;q=0.7" })
    await page.emulateTimezone("Europe/Berlin")
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    )

    let status: "PENDING" | "COMPLETED" | "FAILED" = "PENDING"

    try {
      await page.goto(reviewLink, {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      })

      if (page.url().includes("consent.google.com")) {
        const acceptButtonSelector = 'form[action*="save"] button'
        try {
          await page.waitForSelector(acceptButtonSelector, { timeout: 5000 })
          await page.evaluate((selector) => {
            const buttons = document.querySelectorAll(selector)
            if (buttons.length > 0) (buttons[buttons.length - 1] as HTMLElement).click()
          }, acceptButtonSelector)
          await page.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 15000 }).catch(() => {})
        } catch {
          // Consent could not be accepted; keep PENDING rather than guessing.
        }
      }

      await new Promise((resolve) => setTimeout(resolve, 3000))

      const result = await page.evaluate(() => {
        const bodyText = document.body?.innerText || ""
        const normalized = bodyText.replace(/\s+/g, " ").toLowerCase()

        const removedText =
          normalized.includes("this review is no longer available") ||
          normalized.includes("diese bewertung ist nicht mehr verfügbar") ||
          normalized.includes("questa recensione non è più disponibile") ||
          normalized.includes("cette avis n'est plus disponible")

        const removedSelector =
          Array.from(document.querySelectorAll("span.HlvSq"))
            .some((element) => /no longer available|nicht mehr verfügbar/i.test(element.textContent || ""))

        const reviewVisible = Boolean(
          document.querySelector(".jftiEf") ||
          document.querySelector(".MyEned") ||
          document.querySelector(".jJc9Ad") ||
          document.querySelector(".wiI7pd") ||
          document.querySelector(".WNxzHc")
        )

        const blocked = /captcha|unusual traffic|consent.google.com|sign in to confirm|verify you are human/i.test(
          document.title + " " + bodyText,
        )

        return { removedText, removedSelector, reviewVisible, blocked, url: window.location.href }
      })

      if (result.removedText || result.removedSelector) {
        status = "COMPLETED"
      } else if (result.blocked || result.url.includes("consent.google.com")) {
        status = "PENDING"
      } else if (result.reviewVisible) {
        status = "FAILED"
      } else {
        status = "PENDING"
      }

      await updateReviewRequestStatusInSupabase(db, requestId, status, region)

      const message =
        status === "COMPLETED"
          ? "Confirmed: the review is no longer available."
          : status === "FAILED"
            ? "Confirmed: the review is still visible."
            : "The review status could not be verified safely; please retry later."

      return { success: true, status, message }
    } catch (error) {
      console.error("Error checking review status:", error)

      try {
        await updateReviewRequestStatusInSupabase(db, requestId, "PENDING", region)
      } catch (updateError) {
        console.error("Could not update pending status:", updateError)
      }

      return {
        success: false,
        status: "PENDING" as const,
        message: "The review status could not be verified safely; please retry later.",
      }
    } finally {
      await browser?.close().catch(() => {})
    }
  } catch (error) {
    console.error("Error in checkReviewStatus:", error)
    return {
      success: false,
      status: "PENDING" as const,
      message: error instanceof Error
        ? `Status check could not start: ${error.message}`
        : "Status check could not start.",
    }
  }
}
  
  export async function updateTrackingIdAction(
    requestId: string,
    trackingId: string,
    region: string,
    accessToken: string,
  ) {
    try {
      const { client: db } = await authorizeSupabaseUser(region, accessToken, "admin");
      await updateTrackingId(db, requestId, trackingId, region);
      revalidatePath(`/${region}/review-removal`);
      return { success: true, message: "Tracking ID updated successfully" };
    } catch (error) {
      console.error("Error updating tracking ID:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Failed to update tracking ID",
      };
    }
  }
