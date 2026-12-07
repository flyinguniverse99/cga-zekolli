
import { NextResponse } from "next/server";
import { launchPuppeteerBrowser } from "@/src/libs/utils/puppeteer-browser";

export const maxDuration = 300;

async function fetchReviewDataWithPuppeteer(reviewUrl: string) {
  let browser: Awaited<ReturnType<typeof launchPuppeteerBrowser>> | null = null;

 
  try {
    console.log("LOCAL FETCH-REVIEW ROUTE IS RUNNING");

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

    // Handle Google consent page if it appears.
    if (page.url().includes("consent.google.com")) {
      console.log("Consent page detected.");

      const acceptButtonSelector = 'form[action*="save"] button';

      try {
        await page.waitForSelector(acceptButtonSelector, {
          timeout: 5000,
        });

        await page.evaluate((selector) => {
          const buttons = document.querySelectorAll(selector);

          if (buttons.length > 0) {
            (buttons[buttons.length - 1] as HTMLElement).click();
          }
        }, acceptButtonSelector);

        await page.waitForNavigation({
          waitUntil: "domcontentloaded",
          timeout: 15000,
        }).catch(() => {});
      } catch {
        console.log("Could not automatically accept consent.");
      }
    }

    await page
      .waitForSelector(
        ".jftiEf, .MyEned, .jJc9Ad, .fontTitleSmall.sZ0S5",
        { timeout: 20000 }
      )
      .catch(() => {});

    // Extract business name.
    const businessName = await page.evaluate(() => {
      const selectors = [
        "h1.DUwDvf",
        ".DUwDvf",
        ".fontHeadlineLarge",
        ".daF0l",
      ];

      for (const selector of selectors) {
        const element = document.querySelector(selector);
        const text = element?.textContent?.trim();

        if (text) return text;
      }

      return "";
    });

    // Extract reviewer name.
    const reviewerName = await page.evaluate(() => {
      const invalidText =
        /see translation|see original|english|translation|translated|google translate|shih përkthimin/i;

      const selectors = [
        ".jftiEf .d4r55",
        ".jftiEf .WNxzHc",
        ".jftiEf .TSUbDb",
        ".jftiEf button.WEBjve",
        "button.fontTitleSmall.sZ0S5",
      ];

      for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);

        for (const element of elements) {
          const name = element.textContent?.trim() || "";

          if (
            name &&
            name.length < 100 &&
            !invalidText.test(name)
          ) {
            return name;
          }
        }
      }

      return "";
    });

    // Switch to original review text if Google provides this option.
    const seeOriginalBtn = await page.$(
      'button.WOKzJe[role="switch"][aria-checked="true"]'
    );

    if (seeOriginalBtn) {
      const btnText = await page.evaluate(
        (el) => el.textContent || "",
        seeOriginalBtn
      );

      if (btnText.toLowerCase().includes("see original")) {
        await seeOriginalBtn.click();
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    // Extract review text.
    const reviewText = await page.evaluate(() => {
      const reviewContainer =
        document.querySelector(".MyEned") ||
        document.querySelector(".jJc9Ad") ||
        document.querySelector(".jftiEf");

      if (!reviewContainer) return "";

      let mainComment = "";
      const additionalInfo: string[] = [];

      const mainTextElement =
        reviewContainer.querySelector(".wiI7pd") ||
        reviewContainer.querySelector(".Rj2Vud");

      if (mainTextElement) {
        mainComment = mainTextElement.textContent?.trim() || "";
      }

      const metadataContainer = reviewContainer.querySelector(
        'div[jslog="127691"]'
      );

      if (metadataContainer) {
        const detailBlocks = metadataContainer.querySelectorAll(
          ':scope > div[jslog^="126926"]'
        );

        detailBlocks.forEach((block) => {
          const childDivs = block.querySelectorAll(":scope > div");

          if (childDivs.length === 2) {
            const label = childDivs[0].textContent?.trim();
            const value = childDivs[1].textContent?.trim();

            if (label && value) {
              additionalInfo.push(`${label}\n${value}`);
            }
          } else if (childDivs.length === 1) {
            const text = childDivs[0].textContent?.trim();

            if (text) {
              additionalInfo.push(text);
            }
          }
        });
      }

      const additionalInfoText = additionalInfo.join("\n");
      let finalReviewText = "";

      if (mainComment) {
        finalReviewText = mainComment;

        if (additionalInfoText) {
          finalReviewText += `\n\n${additionalInfoText}`;
        }
      } else if (additionalInfoText) {
        finalReviewText = additionalInfoText;
      } else {
        const starRatingEl = reviewContainer.querySelector(".kvMYJc");
        const ariaLabel =
          starRatingEl?.getAttribute("aria-label") || "";
        const starCount = ariaLabel.match(/\d+/)?.[0];

        if (starCount) {
          finalReviewText =
            `Es handelt sich um eine ${starCount}-Sterne-Bewertung ohne Begründung.`;
        } else {
          finalReviewText =
            "Review with no written comment - ratings only.";
        }
      }

      return finalReviewText.trim();
    });

    // Check for an owner response.
    const hasOwnerResponse = await page.evaluate(() => {
      const responseElement = document.querySelector(".CDe7pd");

      if (!responseElement) return false;

      return /response from the owner|antwort vom inhaber/i.test(
        responseElement.textContent || ""
      );
    });

    return {
      businessName,
      reviewerName,
      reviewText,
      reviewUrl,
      hasOwnerResponse,
    };
  } catch (error) {
    console.error("Failed to fetch Google review data:", error instanceof Error ? error.name : "Unknown error");
    throw error;
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const reviewUrl = searchParams.get("url");

    if (!reviewUrl) {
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

    const reviewData = await fetchReviewDataWithPuppeteer(reviewUrl);

    return NextResponse.json({
      success: true,
      reviewData,
    });
  } catch (error) {
    console.error("Failed to process Google review request:", error instanceof Error ? error.name : "Unknown error");

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch review data",
        error:
          error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
