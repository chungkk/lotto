import OpenAI from 'openai';

const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  throw new Error('Missing OPENAI_API_KEY environment variable');
}

export const openai = new OpenAI({
  apiKey,
});

export async function analyzeLottoData(
  lottoType: string,
  data: any[],
  frequencyAnalysis: { number: number; count: number }[],
  hotNumbers: number[],
  coldNumbers: number[]
): Promise<{ insights: string; suggestions: any }> {
  const prompt = `You are a lottery analysis expert. Analyze the following ${lottoType} lottery data and provide insights and number suggestions.

Past Draws Data (${data.length} draws):
${JSON.stringify(data.slice(0, 10), null, 2)}

Frequency Analysis (Top 20):
${JSON.stringify(frequencyAnalysis.slice(0, 20), null, 2)}

Hot Numbers (most frequent): ${hotNumbers.join(', ')}
Cold Numbers (least frequent): ${coldNumbers.join(', ')}

Based on this data, please provide:
1. Statistical insights about the patterns
2. Analysis of number distribution
3. Suggested numbers for the next draw based on:
   - Frequency patterns
   - Recent trends
   - Statistical probability
   - Balance between hot and cold numbers

${
  lottoType === 'lotto-6aus49'
    ? 'Suggest 6 numbers (1-49) and 1 super number (0-9)'
    : lottoType === 'eurojackpot'
    ? 'Suggest 5 main numbers (1-50) and 2 euro numbers (1-12)'
    : 'Suggest 10 numbers (1-70) for Keno'
}

Provide your response in JSON format:
{
  "insights": "detailed analysis of patterns and trends",
  "suggestions": {
    "numbers": [array of suggested main numbers],
    ${lottoType === 'eurojackpot' ? '"euroNumbers": [2 euro numbers],' : ''}
    ${lottoType === 'lotto-6aus49' ? '"superNumber": number,' : ''}
    "reasoning": "why these numbers were chosen"
  }
}`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content:
            'You are a lottery analysis expert. Provide statistical analysis and suggestions in JSON format.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });

    const result = JSON.parse(completion.choices[0].message.content || '{}');
    return result;
  } catch (error) {
    console.error('OpenAI analysis error:', error);
    throw new Error('Failed to analyze lottery data with AI');
  }
}
