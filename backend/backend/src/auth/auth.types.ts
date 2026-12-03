export type JwtPayload = {
  sub: number;
  email: string;
  role: string;
  type: 'admin' | 'employee';
};

export type AuthUser = {
  id: number;
  email: string;
  role: string;
  status: 'active' | 'inactive';
  type: 'admin' | 'employee';
};
