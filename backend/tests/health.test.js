const request = require('supertest');
const app = require('../src/app');

describe('GET /', () => {
  it('should return 200 OK and health message', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.text).toBe('BargainHub API is running...');
  });
});
