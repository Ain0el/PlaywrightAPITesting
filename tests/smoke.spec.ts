import { test, expect } from '@playwright/test';

//verifikasi API bisa diakses 
test.describe('Smoke Tests - API Health', () => {
  test('API harus dapat diakses', async ({ request }) => {
    const response = await request.get('/');
    expect(response.status()).toBe(200);
  });
});