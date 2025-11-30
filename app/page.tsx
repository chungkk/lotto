'use client';

import { useState } from 'react';
import { LottoType } from '@/types';
import LottoSelector from './components/LottoSelector';
import AnalysisResult from './components/AnalysisResult';
import DataManager from './components/DataManager';

export default function Home() {
  const [selectedLotto, setSelectedLotto] = useState<LottoType>('lotto-6aus49');
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lottoType: selectedLotto,
          numberOfDraws: 100,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setAnalysisData(data);
      } else {
        alert(data.message || 'Failed to analyze data');
      }
    } catch (error) {
      console.error('Analysis error:', error);
      alert('Failed to analyze data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            German Lotto Analysis
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            AI-powered analysis for Lotto 6aus49, Eurojackpot & Keno
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <LottoSelector
              selectedLotto={selectedLotto}
              onSelectLotto={setSelectedLotto}
              onAnalyze={handleAnalyze}
              loading={loading}
            />

            {analysisData && (
              <div className="mt-8">
                <AnalysisResult data={analysisData} />
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <DataManager selectedLotto={selectedLotto} />
          </div>
        </div>

        <footer className="text-center text-sm text-gray-500 dark:text-gray-400 mt-12">
          <p>
            This tool provides statistical analysis and suggestions. Lottery outcomes are
            random and past results do not guarantee future results.
          </p>
        </footer>
      </div>
    </div>
  );
}
