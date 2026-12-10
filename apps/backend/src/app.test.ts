import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import { signAuthToken } from './middleware/auth.js';

const app = createApp();

describe('TripMate Backend Core', () => {
  it('GET /api/v1/health returns service status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.service).toBe('tripmate-backend');
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/v1/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('NOT_FOUND');
  });

  it('POST /api/v1/auth/register validates request body', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('GET /api/v1/auth/me rejects missing token', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('UNAUTHORIZED');
  });

  it('POST /api/v1/uploads/image rejects unauthenticated requests', async () => {
    const res = await request(app).post('/api/v1/uploads/image');
    expect(res.status).toBe(401);
  });

  it('POST /api/v1/uploads/image validates file presence when authenticated', async () => {
    const token = signAuthToken({
      sub: '507f1f77bcf86cd799439011',
      email: 'test@tripmate.dev',
      role: 'user',
    });

    const res = await request(app)
      .post('/api/v1/uploads/image')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('FILE_REQUIRED');
  });

  it('POST /api/v1/auth/demo-login issues short-lived demo tokens for all 7 roles', async () => {
    const roles = [
      'user',
      'admin',
      'hotel_partner',
      'transport_partner',
      'travel_agent',
      'customer_support',
      'content_manager',
    ] as const;

    for (const role of roles) {
      const loginRes = await request(app).post('/api/v1/auth/demo-login').send({ role });
      expect(loginRes.status).toBe(200);
      expect(loginRes.body.data.user.role).toBe(role);
      expect(loginRes.body.data.user.isDemo).toBe(true);

      const token = loginRes.body.data.token as string;
      const demoRes = await request(app)
        .get(`/api/v1/demo/${role}`)
        .set('Authorization', `Bearer ${token}`);

      expect(demoRes.status).toBe(200);
      expect(demoRes.body.data.readOnly).toBe(true);
      expect(demoRes.body.data.sampleData).toBeDefined();
    }
  });

  it('rejects cross-role demo data access with 403', async () => {
    const loginRes = await request(app).post('/api/v1/auth/demo-login').send({ role: 'user' });
    const token = loginRes.body.data.token as string;

    const res = await request(app)
      .get('/api/v1/demo/admin')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.code).toBe('FORBIDDEN_DEMO_ROLE');
  });
});
