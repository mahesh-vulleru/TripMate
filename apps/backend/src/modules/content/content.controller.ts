import type { Request, Response } from 'express';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  CONTENT_MANAGER_OVERVIEW,
  DEMO_DESTINATION_GUIDES,
  DEMO_BLOG_ARTICLES,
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