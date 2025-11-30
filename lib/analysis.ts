import { Lotto6aus49Result, EurojackpotResult, KenoResult, LottoType } from '@/types';

export function calculateFrequency(draws: any[], lottoType: LottoType) {
  const frequencyMap = new Map<number, number>();

  draws.forEach((draw) => {
    draw.numbers.forEach((num: number) => {
      frequencyMap.set(num, (frequencyMap.get(num) || 0) + 1);
    });

    // For Eurojackpot, also count euro numbers
    if (lottoType === 'eurojackpot' && draw.euroNumbers) {
      draw.euroNumbers.forEach((num: number) => {
        frequencyMap.set(num, (frequencyMap.get(num) || 0) + 1);
      });
    }
  });

  return Array.from(frequencyMap.entries())
    .map(([number, count]) => ({ number, count }))
    .sort((a, b) => b.count - a.count);
}

export function getHotNumbers(frequency: { number: number; count: number }[], limit = 10) {
  return frequency.slice(0, limit).map((f) => f.number);
}

export function getColdNumbers(frequency: { number: number; count: number }[], limit = 10) {
  return frequency.slice(-limit).map((f) => f.number);
}

export function analyzePatterns(draws: any[], lottoType: LottoType) {
  if (draws.length === 0) return 'No data available';

  const patterns: string[] = [];

  // Consecutive numbers analysis
  let consecutiveCount = 0;
  draws.forEach((draw) => {
    const sorted = [...draw.numbers].sort((a, b) => a - b);
    for (let i = 0; i < sorted.length - 1; i++) {
      if (sorted[i + 1] - sorted[i] === 1) {
        consecutiveCount++;
      }
    }
  });
  patterns.push(
    `Consecutive numbers appeared in ${((consecutiveCount / draws.length) * 100).toFixed(1)}% of draws`
  );

  // Even/Odd distribution
  let evenCount = 0;
  let oddCount = 0;
  draws.forEach((draw) => {
    draw.numbers.forEach((num: number) => {
      if (num % 2 === 0) evenCount++;
      else oddCount++;
    });
  });
  patterns.push(
    `Even/Odd distribution: ${((evenCount / (evenCount + oddCount)) * 100).toFixed(1)}% even, ${((oddCount / (evenCount + oddCount)) * 100).toFixed(1)}% odd`
  );

  // Number range distribution
  const ranges = [0, 0, 0, 0, 0]; // 5 ranges
  const maxNum = lottoType === 'lotto-6aus49' ? 49 : lottoType === 'eurojackpot' ? 50 : 70;
  const rangeSize = Math.ceil(maxNum / 5);

  draws.forEach((draw) => {
    draw.numbers.forEach((num: number) => {
      const rangeIndex = Math.min(Math.floor((num - 1) / rangeSize), 4);
      ranges[rangeIndex]++;
    });
  });

  patterns.push(
    `Range distribution: ${ranges.map((count, i) => `${i * rangeSize + 1}-${Math.min((i + 1) * rangeSize, maxNum)}: ${count}`).join(', ')}`
  );

  return patterns.join('. ');
}

export function calculateConfidence(analyzedDraws: number, totalDraws: number): number {
  if (totalDraws === 0) return 0;
  const ratio = analyzedDraws / totalDraws;
  return Math.min(Math.round(ratio * 100), 95); // Cap at 95%
}
