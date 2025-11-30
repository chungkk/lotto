import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { connectDB } from '@/lib/mongodb';
import { Eurojackpot } from '@/models/Eurojackpot';
import { ScrapeResponse } from '@/types';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const url = 'https://www.eurojackpot.de/eurojackpot/zahlen-quoten';

    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    const $ = cheerio.load(response.data);
    const results: any[] = [];

    // Example scraping logic - update based on actual website structure
    $('.draw-result').each((index, element) => {
      try {
        const drawNumberText = $(element).find('.draw-number').text().trim();
        const drawNumber = parseInt(drawNumberText.replace(/\D/g, ''));

        const dateText = $(element).find('.draw-date').text().trim();
        const drawDate = new Date(dateText);

        const numbers: number[] = [];
        $(element).find('.main-numbers .number').each((i, numEl) => {
          const num = parseInt($(numEl).text().trim());
          if (!isNaN(num)) numbers.push(num);
        });

        const euroNumbers: number[] = [];
        $(element).find('.euro-numbers .number').each((i, numEl) => {
          const num = parseInt($(numEl).text().trim());
          if (!isNaN(num)) euroNumbers.push(num);
        });

        if (numbers.length === 5 && euroNumbers.length === 2 && !isNaN(drawNumber)) {
          results.push({
            drawDate,
            numbers: numbers.sort((a, b) => a - b),
            euroNumbers: euroNumbers.sort((a, b) => a - b),
            drawNumber,
          });
        }
      } catch (error) {
        console.error('Error parsing draw:', error);
      }
    });

    let savedCount = 0;
    for (const result of results) {
      try {
        await Eurojackpot.findOneAndUpdate(
          { drawNumber: result.drawNumber },
          result,
          { upsert: true, new: true }
        );
        savedCount++;
      } catch (error) {
        console.error('Error saving draw:', error);
      }
    }

    const latestDraw = await Eurojackpot.findOne().sort({ drawDate: -1 });

    const responseData: ScrapeResponse = {
      success: true,
      message: `Successfully scraped and saved ${savedCount} Eurojackpot draws`,
      count: savedCount,
      latestDraw,
    };

    return NextResponse.json(responseData);
  } catch (error: any) {
    console.error('Scraping error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to scrape Eurojackpot data',
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');

    const draws = await Eurojackpot.find()
      .sort({ drawDate: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({
      success: true,
      count: draws.length,
      draws,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
