import React from 'react';
import { StoredArticle } from '../types';
import { Calendar, Link2, Star, Trash2, Newspaper, Image as ImageIcon } from 'lucide-react';

interface ArticleListProps {
  articles: StoredArticle[];
  type: 'history' | 'favorites';
  onSelect: (article: StoredArticle) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
}

export const ArticleList: React.FC<ArticleListProps> = ({ 
  articles, 
  type, 
  onSelect, 
  onToggleFavorite,
  onDelete
}) => {
  if (articles.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
        <div className="bg-gray-50 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
          {type === 'favorites' ? <Star className="text-gray-400" /> : <Calendar className="text-gray-400" />}
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-1">
          {type === 'favorites' ? 'No favorites yet' : 'No history yet'}
        </h3>
        <p className="text-gray-500 text-sm">
          {type === 'favorites' 
            ? 'Articles you star will appear here for quick access.' 
            : 'Summaries you generate will appear here automatically.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {articles.map((article) => (
        <div 
          key={article.id}
          className="bg-white p-4 rounded-xl border border-gray-200 hover:border-brand-200 hover:shadow-md transition-all group relative flex gap-4 overflow-hidden"
        >
          {/* Thumbnail Image Section */}
          <div 
            onClick={() => onSelect(article)}
            className="flex-shrink-0 w-24 h-24 sm:w-32 sm:h-24 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center border border-gray-100 cursor-pointer relative"
          >
            {article.imageUrl ? (
              <img 
                src={article.imageUrl} 
                alt="Thumbnail" 
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-gray-400 w-full h-full bg-gradient-to-br from-gray-50 to-gray-100">
                <Newspaper size={24} className="mb-1 opacity-60" />
                <span className="text-[10px] font-medium opacity-50">Briefly</span>
              </div>
            )}
          </div>

          <div className="flex-grow min-w-0">
            <div className="flex justify-between items-start mb-2">
              <h3 
                onClick={() => onSelect(article)}
                className="font-bold text-gray-900 cursor-pointer hover:text-brand-600 line-clamp-2 pr-16 leading-tight"
              >
                {article.title || article.sources[0]?.title || "News Summary"}
              </h3>
              
              <div className="flex space-x-1 absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg pl-2 shadow-sm border border-gray-100/50">
                <button
                  onClick={(e) => { e.stopPropagation(); onToggleFavorite(article.id); }}
                  className={`p-1.5 rounded-md hover:bg-gray-100 transition-colors ${
                    article.isFavorite ? 'text-yellow-500' : 'text-gray-400'
                  }`}
                  title={article.isFavorite ? "Remove from Saved" : "Save to Favorites"}
                >
                  <Star size={16} fill={article.isFavorite ? "currentColor" : "none"} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(article.id); }}
                  className="p-1.5 rounded-md hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                  title="Delete from History"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            
            <div 
              onClick={() => onSelect(article)}
              className="cursor-pointer"
            >
              <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                {article.markdown.replace(/^[#*`\s]+/, '').substring(0, 150)}...
              </p>
              
              <div className="flex items-center text-xs text-gray-500 space-x-4 flex-wrap gap-y-2">
                <span className="flex items-center">
                  <Calendar size={12} className="mr-1" />
                  {new Date(article.timestamp).toLocaleDateString()}
                </span>
                <span className="flex items-center truncate max-w-[150px]">
                  <Link2 size={12} className="mr-1" />
                  {new URL(article.originalUrl).hostname.replace('www.', '')}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wide
                  ${article.summaryLength === 'short' ? 'bg-purple-100 text-purple-700' : 
                    article.summaryLength === 'medium' ? 'bg-blue-100 text-blue-700' :
                    article.summaryLength === 'long' ? 'bg-green-100 text-green-700' :
                    'bg-orange-100 text-orange-700'
                  }`}>
                  {article.summaryLength === 'short' ? 'Brief' : article.summaryLength.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};