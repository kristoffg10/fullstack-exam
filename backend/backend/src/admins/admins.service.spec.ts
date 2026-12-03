import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Admin } from '../entitites/admin.entity.js';
import { AdminsService } from './admins.service.js';

describe('AdminsService', () => {
  let service: AdminsService;
  let repo: {
    findOne: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  const now = new Date('2026-01-01T00:00:00.000Z');

  beforeEach(async () => {
    repo = {
      findOne: vi.fn(),
      find: vi.fn(),
      create: vi.fn((value) => value),
      save: vi.fn(),
      remove: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminsService,
        { provide: getRepositoryToken(Admin), useValue: repo },
      ],
    }).compile();

    service = module.get(AdminsService);
  });

  it('creates an admin and omits the password hash from the response', async () => {
    repo.findOne.mockResolvedValue(null);
    repo.save.mockResolvedValue({
      id: 1,
      name: 'Ada',
      email: 'ada@example.com',
      role: 'admin',
      status: 'active',
      passwordHash: 'hashed',
      createdAt: now,
      updatedAt: now,
    });

    const result = await service.create({
      name: 'Ada',
      email: 'ada@example.com',
      role: 'admin',
      password: 'password1',
    });

    expect(result).toEqual({
      id: 1,
      name: 'Ada',
      email: 'ada@example.com',
      role: 'admin',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('rejects duplicate emails on create', async () => {
    repo.findOne.mockResolvedValue({ id: 1, email: 'ada@example.com' });

    await expect(
      service.create({
        name: 'Ada',
        email: 'ada@example.com',
        role: 'admin',
        password: 'password1',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws NotFoundException when updating a missing admin', async () => {
    repo.findOne.mockResolvedValue(null);

    await expect(
      service.update(99, { name: 'Nope' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('lists admins without password hashes', async () => {
    repo.find.mockResolvedValue([
      {
        id: 1,
        name: 'Ada',
        email: 'ada@example.com',
        role: 'admin',
        status: 'active',
        passwordHash: 'hashed',
        createdAt: now,
        updatedAt: now,
      },
    ]);

    const rows = await service.findAll();
    expect(rows).toHaveLength(1);
    expect(rows[0]).not.toHaveProperty('passwordHash');
  });
});
