import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../../app.js';
import { signAuthToken } from '../../../middleware/auth.js';
import {
  DEMO_BLOG_ARTICLES,
  DEMO_DESTINATION_GUIDES,
  DEMO_MEDIA_ASSETS,
  DEMO_HOMEPAGE_PROMO_BANNERS,
  CONTENT_MANAGER_OVERVIEW,
} from '../../demo/demo.data.js';
import type { DemoLoginInput } from '../../auth/auth.schema.js';

interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  author: string;
  status: 'published' | 'in_review' | 'draft' | 'archived';
  readTimeMinutes: number;
  tags: string[];
  seoScore: number;
  languages: string[];
  views: number;
  updatedAt: string;
}

const app = createApp();

const DEMO_ROLES: DemoLoginInput['role'][] = [
  'user',
  'admin',
  'hotel_partner',
  'transport_partner',
  'travel_agent',
  'customer_support',
  'content_manager',
];

const CONTENT_ENDPOINTS = [
  '/api/v1/demo/content_manager',
  '/api/v1/content/overview',
  '/api/v1/content/articles',
] as const;

async function getDemoToken(role: DemoLoginInput['role']): Promise<string> {
  const res = await request(app).post('/api/v1/auth/demo-login').send({ role });
  expect(res.status).toBe(200);
  expect(res.body.data.user.role).toBe(role);
  expect(res.body.data.user.isDemo).toBe(true);
  return res.body.data.token as string;
}

describe('Content Manager — Role Isolation & Demo Safety', () => {
  describe('Unauthenticated access (401)', () => {
    for (const endpoint of ['/api/v1/content/overview', '/api/v1/content/articles']) {
      it(`GET ${endpoint} without Bearer token returns 401`, async () => {
        const res = await request(app).get(endpoint);
        expect(res.status).toBe(401);
        expect(res.body.success).toBe(false);
        expect(res.body.code).toBe('UNAUTHORIZED');
      });
    }
  });

  describe('Cross-role rejection (403) on demo endpoint', () => {
    for (const role of DEMO_ROLES.filter((r) => r !== 'content_manager')) {
      it(`GET /api/v1/demo/content_manager with demo token for role "${role}" returns 403`, async () => {
        const token = await getDemoToken(role);
        const res = await request(app)
          .get('/api/v1/demo/content_manager')
          .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(403);
        expect(res.body.success).toBe(false);
        expect(res.body.code).toBe('FORBIDDEN_DEMO_ROLE');
      });
    }
  });

  describe('Cross-role rejection (403) on content endpoints', () => {
    for (const role of DEMO_ROLES.filter((r) => r !== 'content_manager')) {
      for (const endpoint of ['/api/v1/content/overview', '/api/v1/content/articles']) {
        it(`GET ${endpoint} with demo token for role "${role}" returns 403`, async () => {
          const token = await getDemoToken(role);
          const res = await request(app)
            .get(endpoint)
            .set('Authorization', `Bearer ${token}`);

          expect(res.status).toBe(403);
          expect(res.body.success).toBe(false);
          expect(res.body.code).toBe('FORBIDDEN');
        });
      }
    }

    it('GET /api/v1/content/overview with non-content_manager JWT returns 403', async () => {
      const token = signAuthToken({
        sub: '507f1f77bcf86cd799439011',
        email: 'admin@tripmate.dev',
        role: 'admin',
      });

      const res = await request(app)
        .get('/api/v1/content/overview')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe('FORBIDDEN');
    });

    it('GET /api/v1/content/articles with non-content_manager JWT returns 403', async () => {
      const token = signAuthToken({
        sub: '507f1f77bcf86cd799439011',
        email: 'user@tripmate.dev',
        role: 'user',
      });

      const res = await request(app)
        .get('/api/v1/content/articles')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe('FORBIDDEN');
    });
  });

  describe('Authorized content_manager demo access (200)', () => {
    let contentManagerToken: string;

    beforeEach(async () => {
      contentManagerToken = await getDemoToken('content_manager');
    });

    it('GET /api/v1/demo/content_manager returns 200 with demo sample data', async () => {
      const res = await request(app)
        .get('/api/v1/demo/content_manager')
        .set('Authorization', `Bearer ${contentManagerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.role).toBe('content_manager');
      expect(res.body.data.readOnly).toBe(true);
      expect(res.body.data.sampleData).toBeDefined();
      expect(res.body.data.sampleData.overview).toEqual(CONTENT_MANAGER_OVERVIEW);
      expect(res.body.data.sampleData.destinationGuides).toEqual(DEMO_DESTINATION_GUIDES);
      expect(res.body.data.sampleData.blogArticles).toEqual(DEMO_BLOG_ARTICLES);
      expect(res.body.data.sampleData.mediaAssets).toEqual(DEMO_MEDIA_ASSETS);
      expect(res.body.data.sampleData.homepagePromoBanners).toEqual(DEMO_HOMEPAGE_PROMO_BANNERS);
    });

    it('GET /api/v1/content/overview returns 200 with demo overview data', async () => {
      const res = await request(app)
        .get('/api/v1/content/overview')
        .set('Authorization', `Bearer ${contentManagerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.readOnly).toBe(true);
      expect(res.body.data.totalPublishedGuides).toBe(CONTENT_MANAGER_OVERVIEW.totalPublishedGuides);
      expect(res.body.data.draftArticles).toBe(CONTENT_MANAGER_OVERVIEW.draftArticles);
      expect(res.body.data.pendingReviews).toBe(CONTENT_MANAGER_OVERVIEW.pendingReviews);
      expect(res.body.data.totalMonthlyViews).toBe(CONTENT_MANAGER_OVERVIEW.totalMonthlyViews);
      expect(res.body.data.localizationCoveragePercent).toBe(
        CONTENT_MANAGER_OVERVIEW.localizationCoveragePercent
      );
      expect(res.body.data.recentActivity).toBeDefined();
      expect(Array.isArray(res.body.data.recentActivity)).toBe(true);
      expect(res.body.data.recentActivity.length).toBeLessThanOrEqual(5);
    });

    it('GET /api/v1/content/articles returns 200 with demo articles (default pagination)', async () => {
      const res = await request(app)
        .get('/api/v1/content/articles')
        .set('Authorization', `Bearer ${contentManagerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.readOnly).toBe(true);
      expect(Array.isArray(res.body.data.items)).toBe(true);
      expect(res.body.data.items.length).toBeGreaterThan(0);
      expect(res.body.data.items.length).toBeLessThanOrEqual(10);
      expect(res.body.data.pagination).toMatchObject({
        page: 1,
        limit: 10,
        totalItems: DEMO_BLOG_ARTICLES.length,
        totalPages: Math.ceil(DEMO_BLOG_ARTICLES.length / 10),
      });
      expect(res.body.data.items[0]).toMatchObject({
        id: expect.any(String),
        title: expect.any(String),
        slug: expect.any(String),
        summary: expect.any(String),
        author: expect.any(String),
        status: expect.any(String),
        readTimeMinutes: expect.any(Number),
        tags: expect.any(Array),
        seoScore: expect.any(Number),
        languages: expect.any(Array),
        views: expect.any(Number),
        updatedAt: expect.any(String),
      });
    });

    it('GET /api/v1/content/articles respects status filter', async () => {
      const publishedArticles = DEMO_BLOG_ARTICLES.filter((a) => a.status === 'published');
      const draftArticles = DEMO_BLOG_ARTICLES.filter((a) => a.status === 'draft');

      const publishedRes = await request(app)
        .get('/api/v1/content/articles')
        .query({ status: 'published' })
        .set('Authorization', `Bearer ${contentManagerToken}`);

      expect(publishedRes.status).toBe(200);
      expect(publishedRes.body.data.items.every((a: BlogArticle) => a.status === 'published')).toBe(
        true
      );
      expect(publishedRes.body.data.pagination.totalItems).toBe(publishedArticles.length);

      const draftRes = await request(app)
        .get('/api/v1/content/articles')
        .query({ status: 'draft' })
        .set('Authorization', `Bearer ${contentManagerToken}`);

      expect(draftRes.status).toBe(200);
      expect(draftRes.body.data.items.every((a: BlogArticle) => a.status === 'draft')).toBe(true);
      expect(draftRes.body.data.pagination.totalItems).toBe(draftArticles.length);
    });

    it('GET /api/v1/content/articles respects search query', async () => {
      const res = await request(app)
        .get('/api/v1/content/articles')
        .query({ search: 'waterfalls' })
        .set('Authorization', `Bearer ${contentManagerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.items.every((a: BlogArticle) =>
        a.title.toLowerCase().includes('waterfalls') ||
        a.summary.toLowerCase().includes('waterfalls') ||
        a.author.toLowerCase().includes('waterfalls')
      )).toBe(true);
    });

    it('GET /api/v1/content/articles respects tag filter', async () => {
      const res = await request(app)
        .get('/api/v1/content/articles')
        .query({ tag: 'kerala' })
        .set('Authorization', `Bearer ${contentManagerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.items.every((a: BlogArticle) =>
        a.tags.some((tag) => tag.toLowerCase() === 'kerala')
      )).toBe(true);
    });

    it('GET /api/v1/content/articles respects pagination params', async () => {
      const page1 = await request(app)
        .get('/api/v1/content/articles')
        .query({ page: '1', limit: '2' })
        .set('Authorization', `Bearer ${contentManagerToken}`);

      expect(page1.status).toBe(200);
      expect(page1.body.data.pagination.page).toBe(1);
      expect(page1.body.data.pagination.limit).toBe(2);
      expect(page1.body.data.items.length).toBeLessThanOrEqual(2);

      const page2 = await request(app)
        .get('/api/v1/content/articles')
        .query({ page: '2', limit: '2' })
        .set('Authorization', `Bearer ${contentManagerToken}`);

      expect(page2.status).toBe(200);
      expect(page2.body.data.pagination.page).toBe(2);
      expect(page2.body.data.pagination.limit).toBe(2);

      const allIds = new Set([
        ...page1.body.data.items.map((a: BlogArticle) => a.id),
        ...page2.body.data.items.map((a: BlogArticle) => a.id),
      ]);
      expect(allIds.size).toBe(page1.body.data.items.length + page2.body.data.items.length);
    });

    it('GET /api/v1/content/articles clamps limit to max 50', async () => {
      const res = await request(app)
        .get('/api/v1/content/articles')
        .query({ limit: '100' })
        .set('Authorization', `Bearer ${contentManagerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.pagination.limit).toBe(50);
    });

    it('GET /api/v1/content/articles returns requested page but data clamped to valid range', async () => {
      const res = await request(app)
        .get('/api/v1/content/articles')
        .query({ page: '999', limit: '10' })
        .set('Authorization', `Bearer ${contentManagerToken}`);

      expect(res.status).toBe(200);
      // Controller returns requested page number; data slicing uses clamped safePage internally
      expect(res.body.data.pagination.page).toBe(999);
      expect(res.body.data.pagination.totalPages).toBeGreaterThan(0);
      // Data is from the last valid page (page 1 since 6 articles / 10 per page = 1 page)
      expect(res.body.data.items.length).toBeGreaterThan(0);
      expect(res.body.data.items.length).toBeLessThanOrEqual(10);
    });
  });

  describe('Demo data isolation — no MongoDB required', () => {
    it('content endpoints serve data from demo.data.ts without DB connection', async () => {
      const token = await getDemoToken('content_manager');

      const overviewRes = await request(app)
        .get('/api/v1/content/overview')
        .set('Authorization', `Bearer ${token}`);

      expect(overviewRes.body.data.totalPublishedGuides).toBe(CONTENT_MANAGER_OVERVIEW.totalPublishedGuides);
      expect(overviewRes.body.data.draftArticles).toBe(CONTENT_MANAGER_OVERVIEW.draftArticles);
      expect(overviewRes.body.data.recentActivity.length).toBeGreaterThan(0);

      const articlesRes = await request(app)
        .get('/api/v1/content/articles')
        .set('Authorization', `Bearer ${token}`);

      expect(articlesRes.body.data.items.length).toBeGreaterThan(0);
      expect(articlesRes.body.data.items[0].id).toMatch(/^art-\d+$/);
    });
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});