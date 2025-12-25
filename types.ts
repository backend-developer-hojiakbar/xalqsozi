

export enum ViewMode {
  PUBLIC = 'PUBLIC',
  ADMIN = 'ADMIN',
  LIVE_AI = 'LIVE_AI'
}

export type Language = 'uz' | 'oz' | 'ru' | 'en'; // uz: Latin, oz: Cyrillic

export type ArticleStatus = 'published' | 'draft' | 'archived';

export interface Author {
  name: string;
  role: string;
  avatar: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  imageUrl?: string;
  imageAlt?: string; // SEO: Alt text for images
  category: string;
  timestamp: string;
  views: number;
  status: ArticleStatus;
  author?: Author | string; // Updated to support object
  tags?: string[]; // New field
  // SEO Fields
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  slug?: string; // SEO: Friendly URL
  type?: 'standard' | 'video' | 'short'; // Added from frontend usage
}

export interface Category {
  id: string;
  name: string;
  count: number;
  icon?: string; // Lucide icon name or image URL
}

export interface StatData {
  name: string;
  visitors: number;
  retention: number;
}

export enum AspectRatio {
  SQUARE = "1:1",
  PORTRAIT = "3:4",
  LANDSCAPE = "16:9",
  ULTRAWIDE = "21:9"
}

export interface GroundingSource {
  title: string;
  uri: string;
}