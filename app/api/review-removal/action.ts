"use server"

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
    try {
      const { client: db } = await authorizeSupabaseUser(region, accessToken, "admin");


const browser = await launchPuppeteerBrowser()

const page = await browser.newPage()
  
      await page.setExtraHTTPHeaders({
          'Accept-Language': 'en-US,en;q=0.9'
      });
      await page.emulateTimezone('America/New_York');
  
      await page.setUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      );

      let status = "PENDING"
      let screenshotBuffer: Buffer | null = null
  
      try {
        await page.goto(reviewLink, {
          waitUntil: "networkidle2",
          timeout: 60000,
        })

        if (page.url().includes("consent.google.com")) {
            console.log("Consent page detected. Attempting to accept...");
            const acceptButtonSelector = 'form[action*="save"] button';
            await page.waitForSelector(acceptButtonSelector, { timeout: 5000 });
            await page.evaluate((selector) => {
              const buttons = document.querySelectorAll(selector);
              if(buttons.length > 0) {
                (buttons[buttons.length - 1] as HTMLElement).click();
              }
            }, acceptButtonSelector);
            console.log("Clicked 'Accept all'. Waiting for navigation...");
            await page.waitForNavigation({ waitUntil: "networkidle2" });
        }
  
        const removedIndicator = await page.evaluate(() => {
          const span = document.querySelector("span.HlvSq")
          return span?.textContent?.trim() === "This review is no longer available."
        })
  
        if (removedIndicator) {
          status = "COMPLETED"
        } else {
          // screenshotBuffer = await page.screenshot({ fullPage: true })
          status = "FAILED"
        }
      } catch (error) {
        console.error("Error checking review status:", error)
        // screenshotBuffer = await page.screenshot({ fullPage: true })
        status = "FAILED"
      } finally {
        await browser.close()
      }
  
      await updateReviewRequestStatusInSupabase(
        db,
        requestId,
        status as "PENDING" | "COMPLETED" | "FAILED",
        region,
      )
  
      return {
        success: true,
        status,
        message: status === "COMPLETED" ? "Review has been successfully removed" : "Review is still active",
      }
    } catch (error) {
      console.error("Error in checkReviewStatus:", error)
      return {
        success: false,
        message: "Failed to check review status",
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
