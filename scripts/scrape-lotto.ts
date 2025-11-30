import * as fs from "fs";
import * as path from "path";
import * as cheerio from "cheerio";

const BASE_URL =
  "https://www.lottozahlenonline.de/statistik/beide-spieltage/lottozahlen-archiv.php";

interface LottoResult {
  draw_number: number;
  date: string;
  day: string;
  numbers: number[];
  superzahl: number;
  year: number;
}

async function fetchYearData(year: number): Promise<LottoResult[]> {
  const url = year === 2025 ? BASE_URL : `${BASE_URL}?j=${year}`;
  console.log(`Fetching year ${year}...`);

  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
      Accept: "text/html,application/xhtml+xml",
      "Accept-Language": "de,en;q=0.9",
    },
  });
  const html = await response.text();
  const $ = cheerio.load(html);

  const results: LottoResult[] = [];

  // Parse rows - structure uses divs with specific classes
  $(".zahlensuche_nr").each((_, el) => {
    const $row = $(el).parent();
    const drawNum = $(el).text().trim();
    const date = $row.find(".zahlensuche_datum").text().trim();
    const day = $row.find(".zahlensuche_tag").text().trim();

    const numbers: number[] = [];
    $row.find(".zahlensuche_zahl").each((_, numEl) => {
      numbers.push(parseInt($(numEl).text().trim()) || 0);
    });

    const superzahl =
      parseInt($row.find(".zahlensuche_sz").text().trim()) || 0;

    if (numbers.length === 6 && /^\d{2}\.\d{2}\.\d{4}$/.test(date)) {
      results.push({
        draw_number: parseInt(drawNum) || 0,
        date: date,
        day: day,
        numbers: numbers,
        superzahl: superzahl,
        year: year,
      });
    }
  });

  console.log(`  Found ${results.length} draws for year ${year}`);
  return results;
}

async function main() {
  const allResults: LottoResult[] = [];

  // Fetch data from 1955 to 2025
  for (let year = 1955; year <= 2025; year++) {
    try {
      const yearData = await fetchYearData(year);
      allResults.push(...yearData);
      // Small delay to avoid overwhelming the server
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error) {
      console.error(`Error fetching year ${year}:`, error);
    }
  }

  // Sort by date
  allResults.sort((a, b) => {
    const [dayA, monthA, yearA] = a.date.split(".").map(Number);
    const [dayB, monthB, yearB] = b.date.split(".").map(Number);
    const dateA = new Date(yearA, monthA - 1, dayA);
    const dateB = new Date(yearB, monthB - 1, dayB);
    return dateA.getTime() - dateB.getTime();
  });

  // Write to CSV
  const csvPath = path.join(__dirname, "..", "data", "lotto-results.csv");
  const csvDir = path.dirname(csvPath);

  if (!fs.existsSync(csvDir)) {
    fs.mkdirSync(csvDir, { recursive: true });
  }

  const csvHeader =
    "date,day,number1,number2,number3,number4,number5,number6,superzahl,year\n";
  const csvRows = allResults
    .map(
      (r) =>
        `${r.date},${r.day},${r.numbers.join(",")},${r.superzahl},${r.year}`
    )
    .join("\n");

  fs.writeFileSync(csvPath, csvHeader + csvRows);
  console.log(`\nTotal: ${allResults.length} draws saved to ${csvPath}`);
}

main().catch(console.error);
