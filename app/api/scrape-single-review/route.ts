
import { NextResponse } from "next/server";
import { launchPuppeteerBrowser } from "@/src/libs/utils/puppeteer-browser";

export const maxDuration = 300;

const delay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

async function scrapeSingleReview(reviewUrl: string) {
  let browser: Awaited<ReturnType<typeof launchPuppeteerBrowser>> | null = null;

  try {
    browser = await launchPuppeteerBrowser();

    const page = await browser.newPage();

    await page.setExtraHTTPHeaders({
      "Accept-Language": "en-US,en;q=0.9",
    });

    await page.emulateTimezone("America/New_York");

    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) " +
        "AppleWebKit/537.36 (KHTML, like Gecko) " +
        "Chrome/120.0.0.0 Safari/537.36"
    );

    await page.goto(reviewUrl, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });

    // Handle Google's consent page if it appears.
    if (page.url().includes("consent.google.com")) {
      console.log("Google consent page detected.");

      try {
        const acceptSelector = 'form[action*="save"] button';

        await page.waitForSelector(acceptSelector, {
          timeout: 5000,
        });

        await page.evaluate((selector) => {
          const buttons = document.querySelectorAll(selector);

          if (buttons.length > 0) {
            (buttons[buttons.length - 1] as HTMLElement).click();
          }
        }, acceptSelector);

        await page.waitForNavigation({
          waitUntil: "domcontentloaded",
          timeout: 15000,
        }).catch(() => {});
      } catch (error) {
        console.log("Could not automatically accept Google consent.");
      }
    }

    // Wait for Google Maps review content.
    const reviewContainerSelector =
      "div.jftiEf[data-review-id], div[data-review-id]";

    await page.waitForSelector(reviewContainerSelector, {
      timeout: 25000,
    });

    // Extract the business name.
    const businessName = await page.evaluate(() => {
      const selectors = [
        ".daF0l",
        "h1.DUwDvf",
        ".DUwDvf",
        "h1",
      ];

      for (const selector of selectors) {
        const element = document.querySelector(selector);
        const text = element?.textContent?.trim();

        if (text) return text;
      }

      return "Unknown Business";
    });

    // Expand the review and select original text if available.
    await page.evaluate((selector) => {
      const reviewElement = document.querySelector(selector);

      if (!reviewElement) return;

      const moreButton = reviewElement.querySelector("button.w8nwRe");

      if (moreButton) {
        (moreButton as HTMLElement).click();
      }

      const originalButton = reviewElement.querySelector(
        'button.WOKzJe[aria-checked="true"]'
      );

      if (originalButton) {
        (originalButton as HTMLElement).click();
      }
    }, reviewContainerSelector);

    await delay(1500);

    // Extract review details.
    const review = await page.evaluate(
      (containerSelector, name, url) => {
        const reviewElement = document.querySelector(containerSelector);

        if (!reviewElement) return null;

        // Star rating.
        const starRatingEl =
          reviewElement.querySelector(".kvMYJc");

        let starRating = 0;

        if (starRatingEl) {
          const ariaLabel =
            starRatingEl.getAttribute("aria-label") || "";

          const match = ariaLabel.match(/\d+/);

          if (match) {
            starRating = parseInt(match[0], 10);
          }
        }

        if (starRating === 0) {
          const ratingText = reviewElement.querySelector(".fzvQIb");
          const text = ratingText?.textContent || "";
          const match = text.match(/(\d+(?:\.\d+)?)\s*\/\s*5/);

          if (match) {
            starRating = parseFloat(match[1]);
          }
        }


        // Reviewer name extraction.
        let reviewerName = "Unknown Reviewer";

        // Google Maps exposes the reviewer name in the action button's aria-label.
        const actionButtons = reviewElement.querySelectorAll(
          'button[aria-label*="review"]'
        );

        for (const button of actionButtons) {
          const ariaLabel = button.getAttribute("aria-label") || "";

          const match = ariaLabel.match(
            /^Actions for (.+)'s review$/i
          );

          if (match?.[1]) {
            const candidateName = match[1].trim();

            if (
              candidateName.length > 0 &&
              candidateName.length < 100
            ) {
              reviewerName = candidateName;
              break;
            }
          }
        }

        // Fallback to visible reviewer-name elements if needed.
        if (reviewerName === "Unknown Reviewer") {
          const reviewerSelectors = [
            ".d4r55",
            ".TSUbDb",
          ];

          for (const selector of reviewerSelectors) {
            const elements =
              reviewElement.querySelectorAll(selector);

            for (const element of elements) {
              const text = element.textContent?.trim() || "";

              if (
                text.length > 0 &&
                text.length < 100 &&
                !/see translation|see original|english|translation|translated|google translate|shih përkthimin/i.test(text)
              ) {
                reviewerName = text;
                break;
              }
            }

            if (reviewerName !== "Unknown Reviewer") {
              break;
            }
          }
        }


        // Extract review text.
        let reviewText =
          reviewElement.querySelector(".wiI7pd")
            ?.textContent?.trim() || "";

        if (!reviewText) {
          const fallbackTexts: Record<number, string> = {
            1: "Es handelt sich um eine 1-Stern-Bewertung ohne Begründung.",
            2: "Es handelt sich um eine 2-Sterne-Bewertung ohne Begründung.",
            3: "Es handelt sich um eine 3-Sterne-Bewertung ohne Begründung.",
            4: "Es handelt sich um eine 4-Sterne-Bewertung ohne Begründung.",
            5: "Es handelt sich um eine 5-Sterne-Bewertung ohne Begründung.",
          };

          reviewText =
            fallbackTexts[starRating] ||
            "Es handelt sich um eine Bewertung ohne Begründung.";
        }

        // Check for an owner response.
        const hasOwnerResponse = Boolean(
          reviewElement.querySelector(".CDe7pd")
        );

        return {
          businessName: name,
          reviewerName,
          reviewText,
          reviewUrl: url,
          hasOwnerResponse,
          starRating,
        };
      },
      reviewContainerSelector,
      businessName,
      reviewUrl
    );

    if (!review) {
      throw new Error(
        "Failed to extract review data or review is not from Google."
      );
    }

    return review;
  } catch (error) {
    console.error("Failed to scrape a Google review:", error instanceof Error ? error.name : "Unknown error");
    throw error;
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { reviewUrl } = body;

    if (!reviewUrl || typeof reviewUrl !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Review URL is required",
        },
        { status: 400 }
      );
    }

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(reviewUrl);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid review URL",
        },
        { status: 400 }
      );
    }

    const allowedHosts = [
      "google.com",
      "www.google.com",
      "maps.google.com",
      "maps.app.goo.gl",
    ];

    if (
      parsedUrl.protocol !== "https:" ||
      parsedUrl.username ||
      parsedUrl.password ||
      !allowedHosts.includes(parsedUrl.hostname)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Unsupported review URL",
        },
        { status: 400 }
      );
    }

    const review = await scrapeSingleReview(reviewUrl);

    return NextResponse.json({
      success: true,
      review,
    });
  } catch (error) {
    console.error(
      "Error in API route (scrape-single-review):",
      error
    );

    const errorMessage =
      error instanceof Error
        ? error.message
        : "An unknown error occurred";

    return NextResponse.json(
      {
        success: false,
        message: `Failed to scrape review: ${errorMessage}`,
      },
      { status: 500 }
    );
  }
}
