/**
 * Client-side auth helpers.
 * Persist JWT + user from login so ProtectedRoute and API calls can reuse them.
 * localStorage survives refresh; clear it on logout.
 */

const TOKEN_KEY = 'accessToken';
const USER_KEY = 'authUser';

/** Shape returned by POST /auth/login → user field (and useful for UI). */
export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: string;
  type: 'admin' | 'employee';
};

export type LoginResult = {
  accessToken: string;
  user: AuthUser;
};

/** True when a token is stored (does not prove the token is still valid on the server). */
export function isAuthenticated(): boolean {
  return Boolean(localStorage.getItem(TOKEN_KEY));
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

/** Save session after a successful login. */
export function setSession(result: LoginResult): void {
  localStorage.setItem(TOKEN_KEY, result.accessToken);
  localStorage.setItem(USER_KEY, JSON.stringify(result.user));
}

/** Clear session on logout or forced redirect to login. */
export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
