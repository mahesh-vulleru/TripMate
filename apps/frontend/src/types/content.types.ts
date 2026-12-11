export type ContentStatus = 'draft' | 'in_review' | 'published' | 'archived';

export type DestinationCategory =
  | 'Adventure'
  | 'Heritage'
  | 'Beaches'
  | 'Hill Stations'
  | 'Wildlife'
  | 'Spiritual';

export type SupportedLanguage = 'EN' | 'HI' | 'TE' | 'ES' | 'FR';

export type AspectRatio = '16:9' | '4:3' | '1:1';

export interface DestinationGuide {
  id: string;
  title: string;
  slug: string;
  region: string;
  country: string;
  category: DestinationCategory;
  bestTimeToVisit: string;
  avgBudgetPerDay: number;
  isFeatured: boolean;
  status: ContentStatus;
  coverImage: string;
  summary?: string;
  views: number;
  updatedAt: string;
}

export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  bodyMarkdown?: string;
  author: string;
  status: ContentStatus;
  readTimeMinutes: number;
  tags: string[];
  seoScore: number;
  seoMeta?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
  languages: SupportedLanguage[];
  views: number;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  fileName: string;
  url: string;
  altText: string;
  photographer: string;
  aspectRatio: AspectRatio;
  category: string;
  uploadedAt: string;
}

export interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetRoute: string;
  order: number;
  isActive: boolean;
  scheduledFrom: string;
  scheduledTo: string;
}

export interface RecentActivityItem {
  id: string;
  type: 'guide' | 'article' | 'media' | 'banner';
  title: string;
  status: string;
  updatedAt: string;
}

export interface ContentOverviewMetrics {
  totalPublishedGuides: number;
  draftArticles: number;
  pendingReviews: number;
  totalMonthlyViews: number;
  localizationCoveragePercent: number;
  recentActivity: RecentActivityItem[];
}