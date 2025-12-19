import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { ExternalLink, Copy, Check, Globe, Star, Image as ImageIcon, Loader2, Sparkles, ShieldCheck, AlertTriangle, CheckCircle } from 'lucide-react';
import { StoredArticle, ImageSize } from '../types';
import { generateArticleImage, verifyFacts } from '../services/geminiService';
import { ChatInterface } from './ChatInterface';

interface ResultDisplayProps {
  result: StoredArticle | null;
  onToggleFavorite: (id: string) => void;
  onUpdateImage: (id: string, imageUrl: string, size: ImageSize) => void;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, onToggleFavorite, onUpdateImage }) => {
  const [copied, setCopied] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageSize, setImageSize] = useState<ImageSize>('1K');
  const [showChat, setShowChat] = useState(false);
  
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<string | null>(null);

  if (!result) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(result.markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateImage = async () => {
    setIsGeneratingImage(true);
    try {
      // Use title or first 100 chars of summary as prompt
      const prompt = result.title || result.markdown.slice(0, 100);
      const imageUrl = await generateArticleImage(prompt, imageSize);
      onUpdateImage(result.id, imageUrl, imageSize);
    } catch (e) {
      console.error("Failed to generate image", e);
      alert("Failed to generate image. Please try again.");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleVerifyFacts = async () => {
    if (verificationResult) {
      // Toggle off if already viewing (optional, but good UX to clear it)
      // Actually let's just keep it visible or add a clear button inside the result
      return;
    }
    
    setIsVerifying(true);
    try {
      const report = await verifyFacts(result.markdown);
      setVerificationResult(report);
    } catch (e) {
      console.error("Verification failed", e);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up pb-12">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Header Actions */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-lg font-bold text-gray-900 font-serif">Executive Summary</h2>
          <div className="flex items-center space-x-3 sm:space-x-4">
             <button
              onClick={handleVerifyFacts}
              disabled={isVerifying}
              className={`flex items-center space-x-1.5 text-sm font-medium transition-colors ${
                verificationResult 
                  ? 'text-green-600 cursor-default'
                  : 'text-gray-500 hover:text-brand-600'
              }`}
              title="Verify facts & info with Google Search"
            >
              {isVerifying ? (
                <Loader2 size={18} className="animate-spin text-brand-600" />
              ) : (
                <ShieldCheck size={18} />
              )}
              <span className="hidden sm:inline">{isVerifying ? 'Checking...' : 'Verify Facts & Info'}</span>
            </button>
            
            <div className="h-4 w-px bg-gray-300"></div>

             <button
              onClick={() => onToggleFavorite(result.id)}
              className={`flex items-center space-x-1.5 text-sm font-medium transition-colors ${
                result.isFavorite 
                  ? 'text-yellow-500 hover:text-yellow-600' 
                  : 'text-gray-500 hover:text-yellow-500'
              }`}
            >
              <Star size={18} fill={result.isFavorite ? "currentColor" : "none"} />
              <span className="hidden sm:inline">{result.isFavorite ? 'Saved' : 'Save'}</span>
            </button>
            <div className="h-4 w-px bg-gray-300"></div>
            <button
              onClick={handleCopy}
              className="flex items-center space-x-1.5 text-sm font-medium text-gray-500 hover:text-brand-600 transition-colors"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
        
        {/* Image Section */}
        {result.imageUrl ? (
          <div className="relative w-full h-64 md:h-80 bg-gray-100 border-b border-gray-100">
             <img src={result.imageUrl} alt="AI Generated Cover" className="w-full h-full object-cover" />
             <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
               Generated by Gemini 3 Pro ({result.imageSize})
             </div>
          </div>
        ) : (
          <div className="px-6 pt-4 pb-2 border-b border-gray-50 bg-gray-50/30 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center text-sm text-gray-500">
              <Sparkles size={16} className="mr-2 text-purple-500" />
              <span>Enhance this summary with an AI cover image</span>
            </div>
            <div className="flex items-center space-x-2">
              <select 
                value={imageSize}
                onChange={(e) => setImageSize(e.target.value as ImageSize)}
                className="text-xs border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500 bg-white py-1.5"
              >
                <option value="1K">1K</option>
                <option value="2K">2K</option>
                <option value="4K">4K</option>
              </select>
              <button
                onClick={handleGenerateImage}
                disabled={isGeneratingImage}
                className="flex items-center space-x-2 px-3 py-1.5 bg-white border border-gray-200 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-50 hover:border-gray-300 transition-all disabled:opacity-50"
              >
                {isGeneratingImage ? <Loader2 size={14} className="animate-spin" /> : <ImageIcon size={14} />}
                <span>Generate Image</span>
              </button>
            </div>
          </div>
        )}

        {/* Verification Result Section */}
        {verificationResult && (
          <div className="mx-6 mt-6 p-4 bg-green-50 border border-green-200 rounded-xl animate-fade-in-up">
            <div className="flex items-start space-x-3">
              <CheckCircle className="text-green-600 mt-1 flex-shrink-0" size={20} />
              <div className="flex-grow">
                <h3 className="text-sm font-bold text-green-900 mb-1">Fact & Info Checker Report</h3>
                <div className="prose prose-sm prose-green text-green-800 leading-relaxed">
                  <ReactMarkdown>{verificationResult}</ReactMarkdown>
                </div>
              </div>
              <button 
                onClick={() => setVerificationResult(null)}
                className="text-green-400 hover:text-green-700"
              >
                <span className="text-xl">&times;</span>
              </button>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="p-6 md:p-8 prose prose-slate max-w-none prose-headings:font-serif prose-headings:text-gray-900 prose-p:text-gray-700 prose-a:text-brand-600 hover:prose-a:text-brand-700 prose-strong:text-gray-900 leading-8">
          <ReactMarkdown
            components={{
              h1: ({node, ...props}) => <h1 className="text-2xl font-bold mb-4 mt-6" {...props} />,
              h2: ({node, ...props}) => <h2 className="text-xl font-bold mb-3 mt-6 pb-2 border-b border-gray-100" {...props} />,
              h3: ({node, ...props}) => <h3 className="text-lg font-bold mb-2 mt-4 text-brand-700" {...props} />,
              ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-2 mb-4" {...props} />,
              li: ({node, ...props}) => <li className="text-gray-700 leading-relaxed mb-1" {...props} />,
              p: ({node, ...props}) => <p className="mb-4 leading-loose text-gray-800" {...props} />,
              strong: ({node, ...props}) => <strong className="font-semibold text-gray-900" {...props} />,
            }}
          >
            {result.markdown}
          </ReactMarkdown>
        </div>
        
        {/* Toggle Chat */}
        <div className="px-6 py-3 border-t border-gray-100 bg-gray-50 flex justify-center">
          <button 
            onClick={() => setShowChat(!showChat)}
            className="text-brand-600 text-sm font-medium hover:text-brand-700 flex items-center"
          >
            {showChat ? "Hide Chat" : "Chat about this article"}
          </button>
        </div>
      </div>

      {showChat && (
        <ChatInterface articleContext={result.markdown} />
      )}

      {/* Sources Section */}
      {result.sources.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-4 text-gray-900">
            <Globe size={20} className="text-brand-500" />
            <h3 className="font-bold">Sources & Relevant Articles</h3>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            These articles were identified as relevant to verify facts and provide additional context.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {result.sources.map((source, index) => (
              <a
                key={index}
                href={source.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start p-3 rounded-lg border border-gray-100 hover:border-brand-200 hover:bg-brand-50/30 transition-all group"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate group-hover:text-brand-700">
                    {source.title}
                  </p>
                  <p className="text-xs text-gray-500 truncate mt-0.5">
                    {new URL(source.uri).hostname.replace('www.', '')}
                  </p>
                </div>
                <ExternalLink size={14} className="text-gray-400 group-hover:text-brand-500 ml-2 mt-1 flex-shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};