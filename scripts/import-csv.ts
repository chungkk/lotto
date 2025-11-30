import * as fs from "fs";
import * as path from "path";
import mongoose from "mongoose";
import { config } from "dotenv";

config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI!;

const Lotto6aus49Schema = new mongoose.Schema(
  {
    drawDate: { type: Date, required: true, index: true },
    numbers: { type: [Number], required: true },
    superNumber: { type: Number, required: true, min: 0, max: 9 },
    drawNumber: { type: Number, required: true, index: true },
  },
  { timestamps: true }
);

Lotto6aus49Schema.index({ drawDate: -1, drawNumber: -1 });

const Lotto6aus49 =
  mongoose.models.Lotto6aus49 ||
  mongoose.model("Lotto6aus49", Lotto6aus49Schema);

async function importCSV() {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(MONGODB_URI);
  console.log("Connected!");

  const csvPath = path.join(__dirname, "..", "data", "lotto-results.csv");
  const csvContent = fs.readFileSync(csvPath, "utf-8");
  const lines = csvContent.trim().split("\n");

  console.log(`Found ${lines.length - 1} records to import`);

  let importedCount = 0;
  let skippedCount = 0;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const [dateStr, , n1, n2, n3, n4, n5, n6, sz] = line.split(",");

    const [day, month, year] = dateStr.split(".").map(Number);
    const drawDate = new Date(year, month - 1, day);
    const numbers = [n1, n2, n3, n4, n5, n6].map(Number).sort((a, b) => a - b);
    const superNumber = parseInt(sz) || 0;

    try {
      await Lotto6aus49.findOneAndUpdate(
        { drawDate },
        {
          drawDate,
          numbers,
          superNumber,
          drawNumber: i,
        },
        { upsert: true, new: true }
      );
      importedCount++;

      if (importedCount % 500 === 0) {
        console.log(`Imported ${importedCount} records...`);
      }
    } catch (error) {
      console.error(`Error importing line ${i}:`, error);
      skippedCount++;
    }
  }

  const totalCount = await Lotto6aus49.countDocuments();
  console.log(`\nImport complete!`);
  console.log(`- Imported: ${importedCount}`);
  console.log(`- Skipped: ${skippedCount}`);
  console.log(`- Total in DB: ${totalCount}`);

  await mongoose.disconnect();
}

importCSV().catch(console.error);
