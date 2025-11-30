export type LottoType = 'lotto-6aus49' | 'eurojackpot' | 'keno';

export interface Lotto6aus49Result {
  _id?: string;
  drawDate: Date;
  numbers: number[]; // 6 numbers from 1-49
  superNumber: number; // 0-9
  drawNumber: number; // Draw identifier
  createdAt?: Date;
}

export interface EurojackpotResult {
  _id?: string;
  drawDate: Date;
  numbers: number[]; // 5 numbers from 1-50
  euroNumbers: number[]; // 2 numbers from 1-12
  drawNumber: number;
  createdAt?: Date;
}

export interface KenoResult {
  _id?: string;
  drawDate: Date;
  numbers: number[]; // 20 numbers from 1-70
  plus5: string; // 5-digit bonus number
  drawNumber: number;
  createdAt?: Date;
}

export interface AnalysisRequest {
  lottoType: LottoType;
  numberOfDraws?: number; // How many past draws to analyze
}

export interface AnalysisResponse {
  lottoType: LottoType;
  suggestedNumbers: {
    numbers: number[];
    euroNumbers?: number[]; // For Eurojackpot
    superNumber?: number; // For Lotto 6aus49
    plus5?: string; // For Keno
  };
  analysis: {
    hotNumbers: number[];
    coldNumbers: number[];
    frequencyAnalysis: { number: number; count: number }[];
    patternAnalysis: string;
    aiInsights: string;
  };
  confidence: number;
  analyzedDraws: number;
}

export interface ScrapeResponse {
  success: boolean;
  message: string;
  count?: number;
  latestDraw?: any;
}
