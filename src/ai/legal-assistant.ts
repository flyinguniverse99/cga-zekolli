"use server"

import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai'

export interface LegalActionRecommendationInput {
  reviewText: string
  legalTemplates: string[]
  language?: string
  region?: string
}

export interface LegalActionRecommendationOutput {
  recommendation: string
  script: string
}

export async function legalActionRecommendation(
  input: LegalActionRecommendationInput,
): Promise<LegalActionRecommendationOutput> {
  try {
    const { reviewText, region, language = 'en' } = input

    const regionInfo = region?.toUpperCase() === 'AU' 
      ? `### Australian Legal Considerations
- **Misleading & Deceptive Conduct (ACL Section 18)**: Focus on this if the reviewer was never a customer.
- **Defamation**: Argue this if the review contains false statements causing serious harm to reputation.
- **Australian Consumer Law**: Reviews must be based on genuine experiences.`
      : `### EU-Specific Considerations
- **GDPR and Privacy**: The "Right to be Forgotten" is a powerful tool. Link the request to outdated or irrelevant personal data.
- **Cross-Border Issues**: Specify the affected region (e.g., "This impacts users in Germany under German defamation law").
- **EU Digital Services Act**: Platform obligations for content moderation.`

    const systemPrompt = `You are a world-class legal assistant AI specializing in online review removal. You help businesses craft professional takedown notices for Google Reviews.

Your task is to analyze the provided review and generate:
1. A comprehensive recommendation in Markdown format
2. A professional takedown notice script

Always respond with valid JSON containing exactly two fields: "recommendation" and "script".`

    const userPrompt = `Please analyze this Google review and provide legal guidance:

**Review Text:** "${reviewText}"
**Region:** ${region || 'General'}
**Language:** ${language}

Generate a comprehensive response with:

**Recommendation** (Markdown format):
1. **Overview of Google's Legal Removal Process**: Brief explanation tailored to ${region || 'the applicable region'}
2. **Legal Analysis**: Strongest legal argument for removal
3. **Crafting a Strong Submission**: Actionable tips (precise URLs, legal grounds, evidence gathering)
4. **Avoiding Common Mistakes**: Key pitfalls to avoid
5. **${regionInfo}**
6. **Next Steps & Expectations**: Submission guidance and timelines

**Script**: A professionally drafted takedown notice incorporating specific details from the review to build a compelling case.

Respond with valid JSON format:
{
  "recommendation": "markdown content here",
  "script": "professional takedown notice here"
}`

    const result = await generateText({
      model: openai('gpt-4o'),
      system: systemPrompt,
      prompt: userPrompt,
      temperature: 0.7,
    })

    // Parse the JSON response
    let parsedResult: LegalActionRecommendationOutput
    try {
      parsedResult = JSON.parse(result.text)
    } catch (parseError) {
      // Fallback if JSON parsing fails
      console.error('Failed to parse AI response as JSON:', parseError)
      
      // Try to extract content between markers or provide fallback
      const text = result.text
      parsedResult = {
        recommendation: `# Legal Action Recommendation\n\n${text.substring(0, Math.min(1000, text.length))}...`,
        script: `Based on the review provided, here is a professional takedown notice:\n\n${text.substring(Math.max(0, text.length - 500))}`
      }
    }

    return parsedResult

  } catch (error) {
    console.error('Error in legalActionRecommendation:', error)
    
    // Provide a fallback response
    return {
      recommendation: `# Legal Action Recommendation

## Overview
This review requires careful legal analysis for potential removal from Google.

## Legal Analysis
Based on the content: "${input.reviewText.substring(0, 100)}...", we recommend reviewing for:
- Potential defamation claims
- Misleading or deceptive conduct
- Privacy violations
- Factual inaccuracies

## Next Steps
1. Gather supporting evidence
2. Document any factual inaccuracies
3. Prepare a formal takedown request
4. Submit through Google's legal removal process`,
      
      script: `Subject: Legal Request for Review Removal

Dear Google Legal Team,

I am writing to request the removal of a review that violates your community guidelines and applicable laws.

Review Details:
- Content: "${input.reviewText.substring(0, 200)}..."
- Legal Grounds: [To be specified based on analysis]

This review contains [defamatory statements/misleading information/privacy violations] that cause material harm to our business reputation.

We request immediate removal under applicable consumer protection and defamation laws.

Thank you for your consideration.

Best regards,
[Your Name]
[Business Name]`
    }
  }
}
