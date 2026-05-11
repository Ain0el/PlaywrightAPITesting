import { APIRequestContext } from '@playwright/test';

export interface TestUser {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  token?: string;
  userId?: string;
}

export async function createAndLoginUser(
  request: APIRequestContext
): Promise<TestUser> {
  const user: TestUser = {
    firstName: 'Test',
    lastName: 'User',
    email: `test${Date.now()}_${Math.random().toString(36).substring(7)}@example.com`,
    password: 'testPassword123',
  };

  const response = await request.post('/users', { data: user });
  const body = await response.json();
  
  user.token = body.token;
  user.userId = body.user._id;
  
  return user;
}

export function authHeaders(token: string) {
  return {
    'Authorization': `Bearer ${token}`,
  };
}