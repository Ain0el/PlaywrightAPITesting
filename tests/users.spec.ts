import { test, expect } from '@playwright/test';

test.describe('User Registration', () => {
  test('Berhasil register user baru', async ({ request }) => {
    const uniqueEmail = `test${Date.now()}@example.com`;
    
    const response = await request.post('/users', {
      data: {
        firstName: 'John',
        lastName: 'Doe',
        email: uniqueEmail,
        password: 'myPassword123',
      },
    });

    expect(response.status()).toBe(201);
    
    const body = await response.json();
    expect(body).toHaveProperty('user');
    expect(body).toHaveProperty('token');
    expect(body.user.email).toBe(uniqueEmail);
    expect(body.user.firstName).toBe('John');
  });

  test('Gagal register dengan email yang sudah terdaftar', async ({ request }) => {
    
    await request.post('/users', {
      data: {
        firstName: 'Marry',
        lastName: 'Bone',
        email: 'abcdrf@example.com',
        password: 'password123',
      },
    });

    const response = await request.post('/users', {
      data: {
        firstName: 'Mia',
        lastName: 'Baldy',
        email: 'abcdrf@example.com',
        password: 'password456',
      },
    });

    expect(response.status()).toBe(400);
  });

  test('Gagal register dengan password kurang dari 7 karakter', async ({ request }) => {
    const response = await request.post('/users', {
      data: {
        firstName: 'Jane',
        lastName: 'Tinny',
        email: `janetinny@example.com`,
        password: '12345',
      },
    });

    expect(response.status()).toBe(400);
  });

  test('Gagal register tanpa email', async ({ request }) => {
    const response = await request.post('/users', {
      data: {
        firstName: 'James',
        lastName: 'Bone',
        password: 'password123',
      },
    });

    expect(response.status()).toBe(400);
  });
});