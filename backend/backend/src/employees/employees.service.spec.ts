import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Employee } from '../entitites/employee.entity.js';
import { EmployeesService } from './employees.service.js';

describe('EmployeesService', () => {
  let service: EmployeesService;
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
        EmployeesService,
        { provide: getRepositoryToken(Employee), useValue: repo },
      ],
    }).compile();

    service = module.get(EmployeesService);
  });

  it('creates an employee and omits the password hash from the response', async () => {
    repo.findOne.mockResolvedValue(null);
    repo.save.mockResolvedValue({
      id: 1,
      name: 'Bob',
      email: 'bob@example.com',
      department: 'Engineering',
      role: 'developer',
      status: 'active',
      passwordHash: 'hashed',
      createdAt: now,
      updatedAt: now,
    });

    const result = await service.create({
      name: 'Bob',
      email: 'bob@example.com',
      department: 'Engineering',
      role: 'developer',
      password: 'password1',
    });

    expect(result).toEqual({
      id: 1,
      name: 'Bob',
      email: 'bob@example.com',
      department: 'Engineering',
      role: 'developer',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('rejects duplicate emails on create', async () => {
    repo.findOne.mockResolvedValue({ id: 1, email: 'bob@example.com' });

    await expect(
      service.create({
        name: 'Bob',
        email: 'bob@example.com',
        department: 'Engineering',
        role: 'developer',
        password: 'password1',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws NotFoundException when removing a missing employee', async () => {
    repo.findOne.mockResolvedValue(null);

    await expect(service.remove(99)).rejects.toBeInstanceOf(NotFoundException);
  });
});
