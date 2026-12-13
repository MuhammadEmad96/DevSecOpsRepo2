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
  expect(res.body).toEqual({ message: 'Welcome back, Sara!' });
});

test('disk usage requires a folder', async () => {
  const res = await request(app).get('/api/admin/disk-usage');
  expect(res.status).toBe(400);
});

test('backup notification is skipped without a webhook', async () => {
  const res = await request(app).post('/api/admin/notify-backup');
  expect(res.body).toEqual({ sent: false, reason: 'no webhook configured' });
});

// Security regression tests: each one fails again if its vulnerability comes back.
describe('security fixes', () => {
  test('VULN-008: SQL injection in search no longer returns other users notes', async () => {
    const res = await request(app).get(`/api/notes/search?q=${encodeURIComponent("' OR '1'='1")}`);
    expect(res.status).toBe(200);
    expect(res.body.results).toEqual([]);
  });

  test('VULN-009: disk usage rejects anything outside the allow-list', async () => {
    const res = await request(app).get(`/api/admin/disk-usage?folder=${encodeURIComponent('/tmp; id')}`);
    expect(res.status).toBe(400);
  });

  test('VULN-009: disk usage works for an allowed folder', async () => {
    const res = await request(app).get('/api/admin/disk-usage?folder=scripts');
    expect(res.status).toBe(200);
  });

  test('VULN-010: welcome is served as JSON, never as HTML', async () => {
    const res = await request(app).get(`/api/notes/welcome?name=${encodeURIComponent('<script>alert(1)</script>')}`);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.headers['content-type']).not.toMatch(/text\/html/);
  });

  test('rate limiting headers are sent on API responses', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers).toHaveProperty('ratelimit-policy');
  });
});
