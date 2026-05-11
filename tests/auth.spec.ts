import { test, expect } from '@playwright/test';
 
test.describe('Authentication', () => {
 
//daftarkan user sebelum semua test dijalankan
  test.beforeAll(async ({ request }) => {
    await request.post('/users', {
      data: {
        firstName: 'Auth',
        lastName: 'Test',
        email: 'auth.test@example.com',
        password: 'myPassword123',
      },
    });
  });
 
  test('Login berhasil dengan kredensial valid', async ({ request }) => {
    const response = await request.post('/users/login', {
      data: {
        email: 'irisbarn@example.com',
        password: 'myPassword123',
      },
    });

    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body).toHaveProperty('token');
    expect(body.token).toBeTruthy();
    expect(body.user.email).toBe('irisbarn@example.com');
  });

  test('Login gagal dengan password salah', async ({ request }) => {
    const response = await request.post('/users/login', {
      data: {
        email:'irisbarn@example.com',
        password: 'wrongPassword',
      },
    });

    expect(response.status()).toBe(401);
  });

  test('Login gagal dengan email tidak terdaftar', async ({ request }) => {
    const response = await request.post('/users/login', {
      data: {
        email: 'tidakada@example.com',
        password: 'anyPassword',
      },
    });

    expect(response.status()).toBe(401);
  });

   test('GET /users/me berhasil dengan token valid', async ({ request }) => {
    //login dulu untuk dapat token
    const loginResponse = await request.post('/users/login', {
      data: {
        email: 'auth.test@example.com',
        password: 'myPassword123',
      },
    });
    
    const loginBody = await loginResponse.json();
    const token = loginBody.token;
    //token untuk ambil profil
    const response = await request.get('/users/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
 
    expect(response.status()).toBe(200);
 
    const body = await response.json();
    expect(body.email).toBe('auth.test@example.com');
  });

  test('GET /users/me tanpa token harus ditolak', async ({ request }) => {
    const response = await request.get('/users/me', {
      headers: {
        'Authorization': '',
      },
    });

    expect(response.status()).toBe(401);
  });

  test('PATCH /users/me berhasil update profil', async ({ request }) => {
    const loginResponse = await request.post('/users/login', {
      data: {
        email: 'auth.test@example.com',
        password: 'myPassword123',
      },
    });
    const loginBody = await loginResponse.json();
    const token = loginBody.token;
    // update firstName
    const response = await request.patch('/users/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      data: {
        firstName: 'UpdatedName',
      },
    });
     expect(response.status()).toBe(200);
 
    const body = await response.json();
    expect(body.firstName).toBe('UpdatedName');
  });

  test('PATCH /users/me tanpa token harus ditolak', async ({ request }) => {
    const response = await request.patch('/users/me', {
      headers: {
        Authorization: '',
      },
      data: {
        firstName: 'HackerName',
      },
    });
 
    expect(response.status()).toBe(401);
  });

    test('Logout berhasil', async ({ request }) => {
    // login dulu untuk dapat token
    const loginResponse = await request.post('/users/login', {
      data: {
        email: 'auth.test@example.com',
        password: 'myPassword123',
      },
    });
    const loginBody = await loginResponse.json();
    const token = loginBody.token;
    // logout
    const response = await request.post('/users/logout', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
 
    expect(response.status()).toBe(200);
  });

  test('Logout tanpa token harus ditolak', async ({ request }) => {
    const response = await request.post('/users/logout', {
      headers: {
        Authorization: '',
      },
    });
 
    expect(response.status()).toBe(401);
  });

  test('DELETE /users/me berhasil hapus akun', async ({ request }) => {
    // buat user baru khusus untuk dihapus
    await request.post('/users', {
      data: {
        firstName: 'Drew',
        lastName: 'Norris',
        email: 'drewnorris@example.com',
        password: 'myPassword123',
      },
    });

     const loginResponse = await request.post('/users/login', {
      data: {
       email: 'drewnorris@example.com',
       password: 'myPassword123',
      },
    });
    const loginBody = await loginResponse.json();
    const token = loginBody.token;
    // hapus akun
    const response = await request.delete('/users/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
 
    expect(response.status()).toBe(200);
  });

  test('DELETE /users/me tanpa token harus ditolak', async ({ request }) => {
 
    const response = await request.delete('/users/me', {
      headers: {
        Authorization: '',
      },
    });
    expect(response.status()).toBe(401);
  });
});