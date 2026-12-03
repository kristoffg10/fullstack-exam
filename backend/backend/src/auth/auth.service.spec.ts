import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { hash } from 'bcryptjs';
import { Admin } from '../entitites/admin.entity.js';
import { Employee } from '../entitites/employee.entity.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let admins: { findOne: ReturnType<typeof vi.fn> };
  let employees: { findOne: ReturnType<typeof vi.fn> };
  let jwt: { signAsync: ReturnType<typeof vi.fn> };
  let passwordHash: string;

  beforeAll(async () => {
    // Low cost factor keeps unit tests fast.
    passwordHash = await hash('admin1234', 4);
  });

  beforeEach(async () => {
    admins = { findOne: vi.fn() };
    employees = { findOne: vi.fn() };
    jwt = { signAsync: vi.fn().mockResolvedValue('test-token') };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(Admin), useValue: admins },
        { provide: getRepositoryToken(Employee), useValue: employees },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  it('returns a JWT and user for a valid active admin', async () => {
    admins.findOne.mockResolvedValue({
      id: 1,
      name: 'Default Admin',
      email: 'admin@example.com',
      role: 'superadmin',
      status: 'active',
      passwordHash,
    });

    const result = await service.login({
      email: 'admin@example.com',
      password: 'admin1234',
    });

    expect(result.accessToken).toBe('test-token');
    expect(result.user).toEqual({
      id: 1,
      name: 'Default Admin',
      email: 'admin@example.com',
      role: 'superadmin',
      type: 'admin',
    });
    expect(jwt.signAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        sub: 1,
        email: 'admin@example.com',
        type: 'admin',
      }),
    );
  });

  it('rejects invalid credentials', async () => {
    admins.findOne.mockResolvedValue(null);
    employees.findOne.mockResolvedValue(null);

    await expect(
      service.login({ email: 'missing@example.com', password: 'admin1234' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects inactive accounts', async () => {
    admins.findOne.mockResolvedValue({
      id: 2,
      name: 'Inactive',
      email: 'inactive@example.com',
      role: 'admin',
      status: 'inactive',
      passwordHash,
    });

    await expect(
      service.login({
        email: 'inactive@example.com',
        password: 'admin1234',
      }),
    ).rejects.toThrow('Account is inactive');
  });
});
