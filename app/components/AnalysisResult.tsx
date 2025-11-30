'use client';

interface AnalysisResultProps {
  data: any;
}

export default function AnalysisResult({ data }: AnalysisResultProps) {
  const { suggestedNumbers, analysis, confidence, analyzedDraws, lottoType } = data;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Analysis Results
        </h2>
        <div className="text-right">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Based on {analyzedDraws} draws
          </p>
          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
            Confidence: {confidence}%
          </p>
        </div>
      </div>

      {/* Suggested Numbers */}
      <div className="mb-8 p-6 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg text-white">
        <h3 className="text-xl font-semibold mb-4">Suggested Numbers</h3>
        <div className="flex flex-wrap gap-3 mb-4">
          {suggestedNumbers.numbers.map((num: number, idx: number) => (
            <div
              key={idx}
              className="w-12 h-12 rounded-full bg-white text-blue-600 font-bold text-xl flex items-center justify-center shadow-lg"
            >
              {num}
            </div>
          ))}
        </div>

        {lottoType === 'eurojackpot' && suggestedNumbers.euroNumbers && (
          <div>
            <p className="text-sm mb-2">Euro Numbers:</p>
            <div className="flex gap-3">
              {suggestedNumbers.euroNumbers.map((num: number, idx: number) => (
                <div
                  key={idx}
                  className="w-12 h-12 rounded-full bg-yellow-400 text-gray-900 font-bold text-xl flex items-center justify-center shadow-lg"
                >
                  {num}
                </div>
              ))}
            </div>
          </div>
        )}

        {lottoType === 'lotto-6aus49' && suggestedNumbers.superNumber !== undefined && (
          <div>
            <p className="text-sm mb-2">Super Number:</p>
            <div className="w-12 h-12 rounded-full bg-yellow-400 text-gray-900 font-bold text-xl flex items-center justify-center shadow-lg">
              {suggestedNumbers.superNumber}
            </div>
          </div>
        )}

        {suggestedNumbers.reasoning && (
          <p className="mt-4 text-sm opacity-90">{suggestedNumbers.reasoning}</p>
        )}
      </div>

      {/* AI Insights */}
      <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          AI Insights
        </h3>
        <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
          {analysis.aiInsights}
        </p>
      </div>

      {/* Hot & Cold Numbers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
          <h3 className="text-lg font-semibold text-red-700 dark:text-red-400 mb-3">
            Hot Numbers (Most Frequent)
          </h3>
          <div className="flex flex-wrap gap-2">
            {analysis.hotNumbers.map((num: number, idx: number) => (
              <span
                key={idx}
                className="w-10 h-10 rounded-full bg-red-500 text-white font-semibold flex items-center justify-center"
              >
                {num}
              </span>
            ))}
          </div>
        </div>

        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h3 className="text-lg font-semibold text-blue-700 dark:text-blue-400 mb-3">
            Cold Numbers (Least Frequent)
          </h3>
          <div className="flex flex-wrap gap-2">
            {analysis.coldNumbers.map((num: number, idx: number) => (
              <span
                key={idx}
                className="w-10 h-10 rounded-full bg-blue-500 text-white font-semibold flex items-center justify-center"
              >
                {num}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Pattern Analysis */}
      <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          Pattern Analysis
        </h3>
        <p className="text-gray-700 dark:text-gray-300">{analysis.patternAnalysis}</p>
      </div>

      {/* Frequency Table */}
      <div className="mt-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          Number Frequency (Top 20)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-2 text-left">Number</th>
                <th className="px-4 py-2 text-left">Count</th>
                <th className="px-4 py-2 text-left">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {analysis.frequencyAnalysis.map((item: any, idx: number) => (
                <tr key={idx}>
                  <td className="px-4 py-2 font-semibold">{item.number}</td>
                  <td className="px-4 py-2">{item.count}</td>
                  <td className="px-4 py-2">
                    {((item.count / analyzedDraws) * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
