import { NextRequest, NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import { connectDB } from '@/lib/mongodb';
import { Lotto6aus49 } from '@/models/Lotto6aus49';
import { ScrapeResponse } from '@/types';

const BASE_URL =
  'https://www.lottozahlenonline.de/statistik/beide-spieltage/lottozahlen-archiv.php';

interface LottoResult {
  drawNumber: number;
  drawDate: Date;
  numbers: number[];
  superNumber: number;
}

async function fetchYearData(year: number): Promise<LottoResult[]> {
  const url = year === new Date().getFullYear() ? BASE_URL : `${BASE_URL}?j=${year}`;

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      Accept: 'text/html,application/xhtml+xml',
      'Accept-Language': 'de,en;q=0.9',
    },
  });
  const html = await response.text();
  const $ = cheerio.load(html);

  const results: LottoResult[] = [];

  $('.zahlensuche_nr').each((_, el) => {
    const $row = $(el).parent();
    const drawNum = $(el).text().trim();
    const dateStr = $row.find('.zahlensuche_datum').text().trim();

    const numbers: number[] = [];
    $row.find('.zahlensuche_zahl').each((_, numEl) => {
      numbers.push(parseInt($(numEl).text().trim()) || 0);
    });

    const superNumber = parseInt($row.find('.zahlensuche_sz').text().trim()) || 0;

    if (numbers.length === 6 && /^\d{2}\.\d{2}\.\d{4}$/.test(dateStr)) {
      const [day, month, yearNum] = dateStr.split('.').map(Number);
      const drawDate = new Date(yearNum, month - 1, day);

      results.push({
        drawNumber: parseInt(drawNum) || 0,
        drawDate,
        numbers: numbers.sort((a, b) => a - b),
        superNumber,
      });
    }
  });

  return results;
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const startYear = parseInt(searchParams.get('startYear') || '1955');
    const endYear = parseInt(searchParams.get('endYear') || new Date().getFullYear().toString());

    const allResults: LottoResult[] = [];
    let globalDrawNumber = 1;

    for (let year = startYear; year <= endYear; year++) {
      try {
        console.log(`Fetching year ${year}...`);
        const yearData = await fetchYearData(year);

        yearData.forEach((result) => {
          if (result.drawNumber === 0) {
            result.drawNumber = globalDrawNumber++;
          }
        });

        allResults.push(...yearData);
        await new Promise((resolve) => setTimeout(resolve, 300));
      } catch (error) {
        console.error(`Error fetching year ${year}:`, error);
      }
    }

    allResults.sort((a, b) => a.drawDate.getTime() - b.drawDate.getTime());

    let savedCount = 0;
    for (let i = 0; i < allResults.length; i++) {
      const result = allResults[i];
      result.drawNumber = i + 1;

      try {
        await Lotto6aus49.findOneAndUpdate(
          { drawDate: result.drawDate },
          result,
          { upsert: true, new: true }
        );
        savedCount++;
      } catch (error) {
        console.error('Error saving draw:', error);
      }
    }

    const latestDraw = await Lotto6aus49.findOne().sort({ drawDate: -1 });
    const totalCount = await Lotto6aus49.countDocuments();

    const responseData: ScrapeResponse = {
      success: true,
      message: `Successfully imported ${savedCount} Lotto 6aus49 draws (${startYear}-${endYear})`,
      count: savedCount,
      latestDraw,
    };

    return NextResponse.json({ ...responseData, totalCount });
  } catch (error: any) {
    console.error('Scraping error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to scrape Lotto 6aus49 data',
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

    const draws = await Lotto6aus49.find()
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
