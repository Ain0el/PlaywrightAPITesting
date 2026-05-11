import { test, expect } from '@playwright/test';

test.describe('Contacts CRUD', () => {
  test.describe.configure({ mode: 'serial' });

  // simpan token dan id contact untuk dipakai di test berikutnya
  let token = '';
  let contactId = '';

  test.beforeAll(async ({ request }) => {
    await request.post('/users', {
      data: {
        firstName: 'Vienna',
        lastName: 'Wright',
        email: 'viennawright@example.com',
        password: 'myPassword123',
      },
    });

    const loginResponse = await request.post('/users/login', {
      data: {
        email: 'viennawright@example.com',
        password: 'myPassword123',
      },
    });

    const loginBody = await loginResponse.json();
    token = loginBody.token;
  });

  test('POST /contacts - Berhasil membuat contact baru', async ({ request }) => {
    const response = await request.post('/contacts', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      data: {
        firstName: 'Jane',
        lastName: 'Smith',
        birthdate: '1990-01-15',
        email: 'jane.smith@example.com',
        phone: '8005551234',
        street1: '123 Main St',
        street2: 'Apt 4B',
        city: 'Anytown',
        stateProvince: 'CA',
        postalCode: '12345',
        country: 'USA',
      },
    });

    expect(response.status()).toBe(201);

    const body = await response.json();
    expect(body.firstName).toBe('Jane');
    expect(body.lastName).toBe('Smith');
    expect(body.email).toBe('jane.smith@example.com');
    expect(body._id).toBeDefined();

    // simpan id untuk dipakai di test selanjutnya
    contactId = body._id;
  });

  test('GET /contacts - Berhasil mengambil semua contact', async ({ request }) => {
    const response = await request.get('/contacts', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(Array.isArray(body)).toBeTruthy();
    expect(body.length).toBeGreaterThan(0);
  });

  test('GET /contacts/:id - Berhasil mengambil satu contact', async ({ request }) => {
    const response = await request.get(`/contacts/${contactId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body._id).toBe(contactId);
    expect(body.firstName).toBe('Jane');
  });

  test('PUT /contacts/:id - Berhasil update contact', async ({ request }) => {
    const response = await request.put(`/contacts/${contactId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      data: {
        firstName: 'Jane',
        lastName: 'Doe',
        birthdate: '1990-01-15',
        email: 'jane.doe@example.com',
        phone: '8005559999',
        street1: '456 New Street',
        city: 'Newtown',
        stateProvince: 'NY',
        postalCode: '54321',
        country: 'USA',
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.lastName).toBe('Doe');
    expect(body.email).toBe('jane.doe@example.com');
  });

  test('PATCH /contacts/:id - Berhasil update sebagian field', async ({ request }) => {
    const response = await request.patch(`/contacts/${contactId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      data: {
        phone: '8005551111',
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.phone).toBe('8005551111');
  });

  test('DELETE /contacts/:id - Berhasil menghapus contact', async ({ request }) => {
    const response = await request.delete(`/contacts/${contactId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    expect(response.status()).toBe(200);

    const checkResponse = await request.get(`/contacts/${contactId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    expect(checkResponse.status()).toBe(404);
  });

});