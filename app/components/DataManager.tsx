'use client';

import { useState, useEffect } from 'react';
import { LottoType } from '@/types';

interface DataManagerProps {
  selectedLotto: LottoType;
}

export default function DataManager({ selectedLotto }: DataManagerProps) {
  const [loading, setLoading] = useState(false);
  const [dataInfo, setDataInfo] = useState<any>(null);

  const fetchDataInfo = async () => {
    try {
      const endpoint = selectedLotto.replace('-', '');
      const response = await fetch(`/api/scrape/${selectedLotto}?limit=1`);
      const data = await response.json();
      setDataInfo(data);
    } catch (error) {
      console.error('Error fetching data info:', error);
    }
  };

  useEffect(() => {
    fetchDataInfo();
  }, [selectedLotto]);

  const handleScrape = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/scrape/${selectedLotto}`, {
        method: 'POST',
      });

      const data = await response.json();
      if (data.success) {
        alert(`Success! Scraped ${data.count} draws`);
        fetchDataInfo();
      } else {
        alert(data.message || 'Failed to scrape data');
      }
    } catch (error) {
      console.error('Scraping error:', error);
      alert('Failed to scrape data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        Data Management
      </h2>

      {dataInfo && (
        <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
            Current Data
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Total draws: {dataInfo.count || 0}
          </p>
          {dataInfo.draws && dataInfo.draws[0] && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Latest: {new Date(dataInfo.draws[0].drawDate).toLocaleDateString()}
            </p>
          )}
        </div>
      )}

      <button
        onClick={handleScrape}
        disabled={loading}
        className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Scraping...' : 'Update Data'}
      </button>

      <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
        <h3 className="font-semibold text-yellow-800 dark:text-yellow-400 mb-2">
          Note
        </h3>
        <p className="text-sm text-yellow-700 dark:text-yellow-300">
          Click "Update Data" to fetch the latest lottery results from official sources.
          This may take a few moments.
        </p>
      </div>

      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <h3 className="font-semibold text-blue-800 dark:text-blue-400 mb-2">
          How it works
        </h3>
        <ol className="text-sm text-blue-700 dark:text-blue-300 space-y-2 list-decimal list-inside">
          <li>Click "Update Data" to fetch latest results</li>
          <li>Select your lottery type</li>
          <li>Click "Analyze & Get Suggestions"</li>
          <li>Review AI-powered insights and number suggestions</li>
        </ol>
      </div>
    </div>
  );
}
