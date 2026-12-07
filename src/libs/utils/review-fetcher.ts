// Client-side utility functions for review fetching

export interface ReviewData {
  businessName: string;
  reviewerName: string;
  reviewText: string;
  reviewUrl: string;
  hasResponseFromOwner: boolean;
}

// Client-side function to fetch review data via API
export async function fetchReviewData(
  reviewUrl: string
): Promise<ReviewData | null> {
  try {
    const response = await fetch(
      `/api/fetch-review?url=${encodeURIComponent(reviewUrl)}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Error fetching review data: ${response.statusText}`);
    }

    const data = await response.json();

    if (data.success && data.reviewData) {
      // Ensure the naming convention is consistent
      return {
        ...data.reviewData,
        hasResponseFromOwner: data.reviewData.hasOwnerResponse,
      };
    }

    return null;
  } catch (error) {
    console.error("Error fetching review data:", error);
    return null;
  }
}
