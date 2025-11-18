const API_URL = '/api';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'accountant' | 'viewer';
  name: string;
}

export async function login(credentials: LoginRequest): Promise<User> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'فشل تسجيل الدخول');
  }

  const data = await response.json();
  localStorage.setItem('accessToken', data.accessToken);
  return data.user;
}

export async function logout(): Promise<void> {
  localStorage.removeItem('accessToken');
  window.location.href = '/login';
}

export async function getCurrentUser(): Promise<User> {
  const token = localStorage.getItem('accessToken');
  const response = await fetch(`${API_URL}/auth/me`, {
    credentials: 'include',
    headers: token ? {
      'Authorization': `Bearer ${token}`,
    } : {},
  });

  if (!response.ok) {
    throw new Error('Failed to fetch user');
  }

  return response.json();
}
