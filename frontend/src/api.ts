/**
 * Thin API client for the Nest backend.
 * - Prefixed with VITE_API_URL
 * - Attaches Bearer JWT when present
 * - Maps Nest HTTP errors into Error messages the UI can show
 */

import { clearSession, getToken } from './lib/auth';

const API_URL = import.meta.env.VITE_API_URL as string;

export type Admin = {
  id: number;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
};

export type Employee = {
  id: number;
  name: string;
  email: string;
  department: string;
  role: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
};

export type AdminInput = {
  name: string;
  email: string;
  role: string;
  password: string;
};

export type AdminUpdateInput = Partial<AdminInput> & {
  status?: 'active' | 'inactive';
};

export type EmployeeInput = {
  name: string;
  email: string;
  department: string;
  role: string;
  password: string;
};

export type EmployeeUpdateInput = Partial<EmployeeInput> & {
  status?: 'active' | 'inactive';
};

/** Shared fetch wrapper — JSON body, auth header, consistent error messages. */
async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  // JwtAuthGuard expects: Authorization: Bearer <accessToken>
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  // Expired / invalid token → clear local session so ProtectedRoute sends user to login.
  if (res.status === 401) {
    clearSession();
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { message?: string | string[] };
      if (Array.isArray(data.message)) {
        message = data.message.join(', ');
      } else if (typeof data.message === 'string') {
        message = data.message;
      }
    } catch {
      // response body was not JSON — keep generic message
    }
    throw new Error(message);
  }

  // DELETE returns 204 No Content — no JSON body to parse.
  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

// ---------- Auth ----------

export function login(email: string, password: string) {
  return request<{
    accessToken: string;
    user: {
      id: number;
      name: string;
      email: string;
      role: string;
      type: 'admin' | 'employee';
    };
  }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function getMe() {
  return request<{
    id: number;
    email: string;
    role: string;
    status: string;
    type: 'admin' | 'employee';
  }>('/auth/me');
}

// ---------- Admins CRUD ----------

export const adminsApi = {
  list: () => request<Admin[]>('/admins'),
  get: (id: number) => request<Admin>(`/admins/${id}`),
  create: (body: AdminInput) =>
    request<Admin>('/admins', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: number, body: AdminUpdateInput) =>
    request<Admin>(`/admins/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  remove: (id: number) =>
    request<void>(`/admins/${id}`, { method: 'DELETE' }),
};

// ---------- Employees CRUD ----------

export const employeesApi = {
  list: () => request<Employee[]>('/employees'),
  get: (id: number) => request<Employee>(`/employees/${id}`),
  create: (body: EmployeeInput) =>
    request<Employee>('/employees', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  update: (id: number, body: EmployeeUpdateInput) =>
    request<Employee>(`/employees/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  remove: (id: number) =>
    request<void>(`/employees/${id}`, { method: 'DELETE' }),
};
