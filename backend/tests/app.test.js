// API tests (Jest + Supertest). They check that the app works, not that it is secure.
const request = require('supertest');
const app = require('../src/app');

test('GET /api/health returns ok', async () => {
  const res = await request(app).get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: 'ok' });
});

test('lists notes for an owner with formatted dates', async () => {
  const res = await request(app).get('/api/notes?owner=alice');
  expect(res.status).toBe(200);
  expect(res.body).toHaveLength(2);
  expect(res.body[0].created).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
});

test('search finds notes by title', async () => {
  const res = await request(app).get('/api/notes/search?q=Shop');
  expect(res.status).toBe(200);
  expect(res.body.results.map((n) => n.title)).toEqual(['Shopping']);
});

test('welcome page greets the user', async () => {
  const res = await request(app).get('/api/notes/welcome?name=Sara');
  expect(res.text).toContain('Welcome back, Sara!');
});

test('disk usage requires a folder', async () => {
  const res = await request(app).get('/api/admin/disk-usage');
  expect(res.status).toBe(400);
});

test('backup notification is skipped without a webhook', async () => {
  const res = await request(app).post('/api/admin/notify-backup');
  expect(res.body).toEqual({ sent: false, reason: 'no webhook configured' });
});
