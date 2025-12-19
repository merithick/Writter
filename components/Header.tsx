import React from 'react';
import { Newspaper, BookOpen, Star, PlusCircle } from 'lucide-react';

interface HeaderProps {
  activeView: 'home' | 'history' | 'favorites';
  setActiveView: (view: 'home' | 'history' | 'favorites') => void;
}

export const Header: React.FC<HeaderProps> = ({ activeView, setActiveView }) => {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div 
          className="flex items-center space-x-3 cursor-pointer" 
          onClick={() => setActiveView('home')}
        >
          <div className="bg-brand-600 p-2 rounded-lg text-white">
            <Newspaper size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Briefly.</h1>
            <p className="hidden sm:block text-xs text-gray-500 font-medium">Business • Finance • Tech</p>
          </div>
        </div>
        
        <nav className="flex space-x-1 bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveView('home')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeView === 'home'
                ? 'bg-white text-brand-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200/50'
            }`}
          >
            <PlusCircle size={16} />
            <span className="hidden sm:inline">New Brief</span>
          </button>
          
          <button
            onClick={() => setActiveView('history')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeView === 'history'
                ? 'bg-white text-brand-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200/50'
            }`}
          >
            <BookOpen size={16} />
            <span className="hidden sm:inline">History</span>
          </button>

          <button
            onClick={() => setActiveView('favorites')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeView === 'favorites'
                ? 'bg-white text-brand-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200/50'
            }`}
          >
            <Star size={16} />
            <span className="hidden sm:inline">Saved</span>
          </button>
        </nav>
      </div>
    </header>
  );
};