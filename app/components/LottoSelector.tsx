'use client';

import { LottoType } from '@/types';

interface LottoSelectorProps {
  selectedLotto: LottoType;
  onSelectLotto: (lotto: LottoType) => void;
  onAnalyze: () => void;
  loading: boolean;
}

const lottoTypes = [
  { id: 'lotto-6aus49' as LottoType, name: 'Lotto 6aus49', description: '6 numbers from 1-49 + Super' },
  { id: 'eurojackpot' as LottoType, name: 'Eurojackpot', description: '5 numbers + 2 Euro numbers' },
  { id: 'keno' as LottoType, name: 'Keno', description: '20 numbers from 1-70' },
];

export default function LottoSelector({
  selectedLotto,
  onSelectLotto,
  onAnalyze,
  loading,
}: LottoSelectorProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        Select Lottery Type
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {lottoTypes.map((lotto) => (
          <button
            key={lotto.id}
            onClick={() => onSelectLotto(lotto.id)}
            className={`p-4 rounded-lg border-2 transition-all ${
              selectedLotto === lotto.id
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
            }`}
          >
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
              {lotto.name}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {lotto.description}
            </p>
          </button>
        ))}
      </div>

      <button
        onClick={onAnalyze}
        disabled={loading}
        className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Analyzing...' : 'Analyze & Get Suggestions'}
      </button>
    </div>
  );
}
