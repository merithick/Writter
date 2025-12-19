export type SummaryLength = 'short' | 'medium' | 'long' | 'deep_dive';
export type ImageSize = '1K' | '2K' | '4K';

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface SummaryResult {
  markdown: string;
  sources: {
    uri: string;
    title: string;
  }[];
  title?: string; // Extracted or generated title for image prompting
}

export interface StoredArticle extends SummaryResult {
  id: string;
  originalUrl: string;
  summaryLength: SummaryLength;
  timestamp: number;
  isFavorite: boolean;
  imageUrl?: string;
  imageSize?: ImageSize;
}

export interface NewsArticle {
  url: string;
  domain: string;
  summaryLength: SummaryLength;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}
