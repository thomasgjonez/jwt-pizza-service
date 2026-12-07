const request = require('supertest');
const app = require('../service');

test('welcome message', async () => {
  const res = await request(app).get('/');
  expect(res.status).toBe(200);
  expect(res.body.message).toBe('welcome to JWT Pizza');
  expect(res.body.version).toBeDefined();
});

test('docs endpoint lists all router docs', async () => {
  const res = await request(app).get('/api/docs');
  expect(res.status).toBe(200);
  expect(Array.isArray(res.body.endpoints)).toBe(true);
  expect(res.body.endpoints.length).toBeGreaterThan(0);
  // Internal config (db host, factory url) must not be disclosed.
  expect(res.body.config).toBeUndefined();
});

test('unknown endpoint returns 404', async () => {
  const res = await request(app).get('/api/does-not-exist');
  expect(res.status).toBe(404);
  expect(res.body.message).toBe('unknown endpoint');
});

test('allows only allowlisted origins for CORS', async () => {
  const allowed = await request(app).get('/').set('Origin', 'https://pizza.pizza-tgjones.click');
  expect(allowed.headers['access-control-allow-origin']).toBe('https://pizza.pizza-tgjones.click');

  const disallowed = await request(app).get('/').set('Origin', 'https://example.com');
  expect(disallowed.headers['access-control-allow-origin']).toBeUndefined();
});
