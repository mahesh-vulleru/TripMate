import type { Request, Response } from 'express';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  CONTENT_MANAGER_OVERVIEW,
  DEMO_BLOG_ARTICLES,
  DEMO_DESTINATION_GUIDES,
  DEMO_MEDIA_ASSETS,
  DEMO_HOMEPAGE_PROMO_BANNERS,
} from '../demo/demo.data.js';

interface OverviewResponse {
  totalPublishedGuides: number;
  draftArticles: number;
  pendingReviews: number;
  totalMonthlyViews: number;
  localizationCoveragePercent: number;
  recentActivity: Array<{
    id: string;
    type: 'guide' | 'article' | 'media' | 'banner';
    title: string;
    status: string;
    updatedAt: string;
  }>;
}

function buildDemoOverview(): OverviewResponse {
  const allItems: Array<{
    id: string;
    type: 'guide' | 'article' | 'media' | 'banner';
    title: string;
    status: string;
    updatedAt: string;
  }> = [
    ...DEMO_DESTINATION_GUIDES.map((g) => ({
      id: g.id,
      type: 'guide' as const,
      title: g.title,
      status: g.status,
      updatedAt: g.updatedAt,
    })),
    ...DEMO_BLOG_ARTICLES.map((a) => ({
      id: a.id,
      type: 'article' as const,
      title: a.title,
      status: a.status,
      updatedAt: a.updatedAt,
    })),
    ...DEMO_MEDIA_ASSETS.map((m) => ({
      id: m.id,
      type: 'media' as const,
      title: m.fileName,
      status: 'uploaded',
      updatedAt: m.uploadedAt,
    })),
    ...DEMO_HOMEPAGE_PROMO_BANNERS.map((b) => ({
      id: b.id,
      type: 'banner' as const,
      title: b.title,
      status: b.isActive ? 'active' : 'inactive',
      updatedAt: b.scheduledFrom,
    })),
  ];

  const recentActivity = allItems
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
    .slice(0, 5);

  return {
    totalPublishedGuides: CONTENT_MANAGER_OVERVIEW.totalPublishedGuides,
    draftArticles: CONTENT_MANAGER_OVERVIEW.draftArticles,
    pendingReviews: CONTENT_MANAGER_OVERVIEW.pendingReviews,
    totalMonthlyViews: CONTENT_MANAGER_OVERVIEW.totalMonthlyViews,
    localizationCoveragePercent: CONTENT_MANAGER_OVERVIEW.localizationCoveragePercent,
    recentActivity,
  };
}

function buildProductionOverview(): OverviewResponse {
  return {
    totalPublishedGuides: 0,
    draftArticles: 0,
    pendingReviews: 0,
    totalMonthlyViews: 0,
    localizationCoveragePercent: 0,
    recentActivity: [],
  };
}

export async function getContentOverview(req: Request, res: Response): Promise<Response> {
  if (!req.user || req.user.role !== 'content_manager') {
    throw new AppError('Insufficient permissions for this resource', 403, 'FORBIDDEN');
  }

  const isDemo = Boolean(req.user.isDemo);
  const overview = isDemo ? buildDemoOverview() : buildProductionOverview();

  return sendSuccess(
    res,
    {
      ...overview,
      readOnly: isDemo,
    },
    'Content overview retrieved'
  );
}

interface ArticlesQueryParams {
  status?: 'draft' | 'in_review' | 'published' | 'archived' | 'all';
  search?: string;
  tag?: string;
  page?: string;
  limit?: string;
}

interface PaginatedArticlesResponse {
  items: typeof DEMO_BLOG_ARTICLES;
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

function filterArticles(articles: typeof DEMO_BLOG_ARTICLES, query: ArticlesQueryParams): typeof DEMO_BLOG_ARTICLES {
  let filtered = [...articles];

  if (query.status && query.status !== 'all') {
    filtered = filtered.filter((article) => article.status === query.status);
  }

  if (query.search) {
    const searchLower = query.search.toLowerCase();
    filtered = filtered.filter(
      (article) =>
        article.title.toLowerCase().includes(searchLower) ||
        article.summary.toLowerCase().includes(searchLower) ||
        article.author.toLowerCase().includes(searchLower)
    );
  }

  if (query.tag) {
    const tagLower = query.tag.toLowerCase();
    filtered = filtered.filter((article) =>
      article.tags.some((tag) => tag.toLowerCase() === tagLower)
    );
  }

  return filtered;
}

function paginateArticles(
  articles: typeof DEMO_BLOG_ARTICLES,
  page: number,
  limit: number
): { items: typeof DEMO_BLOG_ARTICLES; totalItems: number; totalPages: number } {
  const totalItems = articles.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * limit;
  const items = articles.slice(start, start + limit);

  return { items, totalItems, totalPages };
}

export async function getContentArticles(req: Request, res: Response): Promise<Response> {
  if (!req.user || req.user.role !== 'content_manager') {
    throw new AppError('Insufficient permissions for this resource', 403, 'FORBIDDEN');
  }

  const isDemo = Boolean(req.user.isDemo);

  const { status = 'all', search = '', tag = '', page = '1', limit = '10' } = req.query as ArticlesQueryParams;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

  let articles: typeof DEMO_BLOG_ARTICLES;
  let totalItems: number;
  let totalPages: number;
  let items: typeof DEMO_BLOG_ARTICLES;

  if (isDemo) {
    const filtered = filterArticles(DEMO_BLOG_ARTICLES, { status, search, tag });
    const paginated = paginateArticles(filtered, pageNum, limitNum);
    items = paginated.items;
    totalItems = paginated.totalItems;
    totalPages = paginated.totalPages;
  } else {
    articles = [];
    totalItems = 0;
    totalPages = 0;
    items = [];
  }

  return sendSuccess(
    res,
    {
      items,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalItems,
        totalPages,
      },
      readOnly: isDemo,
    },
    'Content articles retrieved'
  );
}