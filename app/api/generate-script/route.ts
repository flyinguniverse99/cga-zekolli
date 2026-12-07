import { NextResponse } from 'next/server';
import { legalActionRecommendation } from '@/src/ai/legal-assistant';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { reviewText, region } = body;

    if (!reviewText) {
      return NextResponse.json({ error: 'Review text is required' }, { status: 400 });
    }

    const legalTemplates = [
      "template-de-1", "template-de-2", "template-de-3", "template-de-4", 
      "template-de-5", "template-de-6", "template-de-7", "template-aus-1", 
      "template-aus-2", "template-aus-3", "template-aus-4", "template-aus-5"
    ];
    
    const language = region === 'au' ? 'en' : 'de';

    console.log('Generating legal recommendation for:', { region, language });

    const result = await legalActionRecommendation({
      reviewText,
      legalTemplates,
      language,
      region,
    });

    console.log('Successfully generated legal recommendation');

    return NextResponse.json({ 
      script: result.script,
      recommendation: result.recommendation 
    });

  } catch (error) {
    console.error('Error generating script:', error);
    
    // Return a more detailed error response
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    return NextResponse.json({ 
      error: 'Failed to generate script',
      details: errorMessage,
      fallback: {
        script: 'A professional takedown notice template will be generated here.',
        recommendation: '# Legal Recommendation\n\nA comprehensive legal analysis will be provided here.'
      }
    }, { status: 500 });
  }
}
