import { NextResponse } from "next/server"
import { ReviewSchema } from "@/libs/review"

export async function POST(req: Request) {
  try {
    const json = await req.json()

    // Validate & parse in one step
    const parseResult = ReviewSchema.safeParse({
      ...json,
      // Ensure price and reporter are properly typed
      price: json.price ? Number(json.price) : 0,
      reporter: json.reporter || "",
    })

    if (!parseResult.success) {
      return NextResponse.json(
        {
          success: false,
          errors: parseResult.error.flatten(),
        },
        { status: 400 },
      )
    }

    return NextResponse.json({
      success: true,
      message: "Review removal request submitted successfully",
    })
  } catch (error) {
    console.error("Error processing review removal request:", error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to process review removal request",
      },
      { status: 500 },
    )
  }
}
