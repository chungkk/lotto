import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Lotto6aus49 } from '@/models/Lotto6aus49';
import { Eurojackpot } from '@/models/Eurojackpot';
import { Keno } from '@/models/Keno';
import { analyzeLottoData } from '@/lib/openai';
import {
  calculateFrequency,
  getHotNumbers,
  getColdNumbers,
  analyzePatterns,
  calculateConfidence,
} from '@/lib/analysis';
import { AnalysisRequest, AnalysisResponse, LottoType } from '@/types';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body: AnalysisRequest = await request.json();
    const { lottoType, numberOfDraws = 100 } = body;

    if (!lottoType) {
      return NextResponse.json(
        { success: false, message: 'lottoType is required' },
        { status: 400 }
      );
    }

    // Fetch historical data based on lotto type
    let draws: any[];
    switch (lottoType) {
      case 'lotto-6aus49':
        draws = await Lotto6aus49.find()
          .sort({ drawDate: -1 })
          .limit(numberOfDraws)
          .lean();
        break;
      case 'eurojackpot':
        draws = await Eurojackpot.find()
          .sort({ drawDate: -1 })
          .limit(numberOfDraws)
          .lean();
        break;
      case 'keno':
        draws = await Keno.find()
          .sort({ drawDate: -1 })
          .limit(numberOfDraws)
          .lean();
        break;
      default:
        return NextResponse.json(
          { success: false, message: 'Invalid lotto type' },
          { status: 400 }
        );
    }

    if (draws.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'No data available. Please scrape data first.',
        },
        { status: 404 }
      );
    }

    // Calculate frequency analysis
    const frequencyAnalysis = calculateFrequency(draws, lottoType);
    const hotNumbers = getHotNumbers(frequencyAnalysis, 10);
    const coldNumbers = getColdNumbers(frequencyAnalysis, 10);
    const patternAnalysis = analyzePatterns(draws, lottoType);

    // Get AI insights and suggestions
    const aiResult = await analyzeLottoData(
      lottoType,
      draws,
      frequencyAnalysis,
      hotNumbers,
      coldNumbers
    );

    // Calculate confidence based on data availability
    let totalDrawsInDb = 0;
    switch (lottoType) {
      case 'lotto-6aus49':
        totalDrawsInDb = await Lotto6aus49.countDocuments();
        break;
      case 'eurojackpot':
        totalDrawsInDb = await Eurojackpot.countDocuments();
        break;
      case 'keno':
        totalDrawsInDb = await Keno.countDocuments();
        break;
    }
    const confidence = calculateConfidence(draws.length, totalDrawsInDb);

    const response: AnalysisResponse = {
      lottoType,
      suggestedNumbers: aiResult.suggestions,
      analysis: {
        hotNumbers,
        coldNumbers,
        frequencyAnalysis: frequencyAnalysis.slice(0, 20),
        patternAnalysis,
        aiInsights: aiResult.insights,
      },
      confidence,
      analyzedDraws: draws.length,
    };

    return NextResponse.json({
      success: true,
      ...response,
    });
  } catch (error: any) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to analyze lottery data',
      },
      { status: 500 }
    );
  }
}
