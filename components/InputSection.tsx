import React, { useState } from 'react';
import { Link2, ArrowRight, Loader2 } from 'lucide-react';
import { SummaryLength } from '../types';

interface InputSectionProps {
  onSummarize: (url: string, length: SummaryLength) => void;
  isLoading: boolean;
}

export const InputSection: React.FC<InputSectionProps> = ({ onSummarize, isLoading }) => {
  const [url, setUrl] = useState('');
  // Map slider values 0-3 to our types
  const [sliderValue, setSliderValue] = useState<number>(0);

  const lengthMap: Record<number, SummaryLength> = {
    0: 'short',
    1: 'medium',
    2: 'long',
    3: 'deep_dive'
  };

  const labelMap: Record<number, { title: string; desc: string }> = {
    0: { title: 'Short', desc: '30-50 Words (Tamil)' },
    1: { title: 'Medium', desc: '~150 Words' },
    2: { title: 'Long', desc: '~300 Words' },
    3: { title: 'Deep Dive', desc: '600+ Words' },
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onSummarize(url, lengthMap[sliderValue]);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 mb-8">
      <form onSubmit={handleSubmit} className="space-y-8">
        <div>
          <label htmlFor="url" className="block text-sm font-semibold text-gray-700 mb-2">
            Article URL
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Link2 size={20} />
            </div>
            <input
              type="url"
              id="url"
              required
              className="block w-full pl-10 pr-4 py-3 border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all text-gray-900 placeholder-gray-400 bg-gray-50"
              placeholder="https://www.bloomberg.com/news/articles/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-end mb-4">
             <span className="block text-sm font-semibold text-gray-700">
              Summary Length
            </span>
            <div className="text-right">
              <span className="text-brand-600 font-bold text-sm block">
                {labelMap[sliderValue].title}
              </span>
              <span className="text-xs text-gray-500">
                {labelMap[sliderValue].desc}
              </span>
            </div>
          </div>
          
          <div className="relative pt-1 pb-2">
            <input
              type="range"
              min="0"
              max="3"
              step="1"
              value={sliderValue}
              onChange={(e) => setSliderValue(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-2 px-1">
              <span>Short</span>
              <span>Medium</span>
              <span>Long</span>
              <span>Deep Dive</span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || !url}
          className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3.5 px-6 rounded-xl transition-colors duration-200 flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-brand-500/30"
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              <span>Generating Tamil Summary...</span>
            </>
          ) : (
            <>
              <span>Generate Brief</span>
              <ArrowRight size={20} />
            </>
          )}
        </button>
      </form>
    </div>
  );
};