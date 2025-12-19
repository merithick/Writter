import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { InputSection } from './components/InputSection';
import { ResultDisplay } from './components/ResultDisplay';
import { ArticleList } from './components/ArticleList';
import { generateNewsSummary } from './services/geminiService';
import { SummaryLength, StoredArticle, ImageSize } from './types';
import { AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [currentResult, setCurrentResult] = useState<StoredArticle | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [activeView, setActiveView] = useState<'home' | 'history' | 'favorites'>('home');
  const [history, setHistory] = useState<StoredArticle[]>([]);

  // Load history from local storage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('briefly_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('briefly_history', JSON.stringify(history));
  }, [history]);

  const handleSummarize = async (url: string, length: SummaryLength) => {
    setIsLoading(true);
    setError(null);
    setCurrentResult(null);

    try {
      const data = await generateNewsSummary(url, length);
      
      const newArticle: StoredArticle = {
        ...data,
        id: crypto.randomUUID(),
        originalUrl: url,
        summaryLength: length,
        timestamp: Date.now(),
        isFavorite: false,
      };

      setCurrentResult(newArticle);
      setHistory(prev => [newArticle, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleFavorite = (id: string) => {
    setHistory(prev => prev.map(item => 
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    ));

    // Update current result if it's the one being toggled
    if (currentResult && currentResult.id === id) {
      setCurrentResult(prev => prev ? { ...prev, isFavorite: !prev.isFavorite } : null);
    }
  };

  const handleDelete = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
    if (currentResult && currentResult.id === id) {
      setCurrentResult(null);
      if (activeView === 'home') {
        setCurrentResult(null);
      }
    }
  };

  const handleUpdateImage = (id: string, imageUrl: string, size: ImageSize) => {
    setHistory(prev => prev.map(item => 
      item.id === id ? { ...item, imageUrl, imageSize: size } : item
    ));

    if (currentResult && currentResult.id === id) {
      setCurrentResult(prev => prev ? { ...prev, imageUrl, imageSize: size } : null);
    }
  };

  const handleSelectArticle = (article: StoredArticle) => {
    setCurrentResult(article);
    setActiveView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const favorites = history.filter(item => item.isFavorite);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Header activeView={activeView} setActiveView={setActiveView} />
      
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-4xl">
        
        {activeView === 'home' && (
          <>
            {!currentResult && !isLoading && (
               <div className="text-center mb-10">
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 mb-4">
                  Briefly.
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  Turn long articles into concise, actionable intelligence. 
                  We read the news so you don't have to.
                </p>
              </div>
            )}

            <InputSection onSummarize={handleSummarize} isLoading={isLoading} />

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8 flex items-start space-x-3 animate-fade-in-up">
                <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                <div>
                  <h3 className="text-sm font-bold text-red-800">Analysis Failed</h3>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
            )}

            <ResultDisplay 
              result={currentResult} 
              onToggleFavorite={handleToggleFavorite}
              onUpdateImage={handleUpdateImage}
            />
          </>
        )}

        {activeView === 'history' && (
          <div className="animate-fade-in-up">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 font-serif">History</h2>
            <ArticleList 
              articles={history} 
              type="history" 
              onSelect={handleSelectArticle}
              onToggleFavorite={handleToggleFavorite}
              onDelete={handleDelete}
            />
          </div>
        )}

        {activeView === 'favorites' && (
          <div className="animate-fade-in-up">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 font-serif">Saved Summaries</h2>
            <ArticleList 
              articles={favorites} 
              type="favorites" 
              onSelect={handleSelectArticle}
              onToggleFavorite={handleToggleFavorite}
              onDelete={handleDelete}
            />
          </div>
        )}

      </main>

      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-5xl mx-auto px-4 py-8 text-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} Briefly AI News Aggregator.</p>
          <p className="mt-2 text-xs">
            Powered by Gemini 2.5 Flash, Flash-Lite, & Pro.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
