import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'bcryptjs';
import { Repository } from 'typeorm';
import { Admin } from '../entitites/admin.entity.js';
import { AdminDto } from './dto/admin.dto.js';
import { UpdateAdminDto } from './dto/update-admin.dto.js';

type AdminResponse = {
  id: number;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class AdminsService {
  constructor(
    @InjectRepository(Admin)
    private readonly admins: Repository<Admin>,
  ) {}

  async create(dto: AdminDto): Promise<AdminResponse> {
    const existing = await this.admins.findOne({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Email is already in use');
    }

    const admin = this.admins.create({
      name: dto.name,
      email: dto.email,
      role: dto.role,
      passwordHash: await hash(dto.password, 10),
      status: 'active',
    });

    const saved = await this.admins.save(admin);
    return this.toResponse(saved);
  }

  async findAll(): Promise<AdminResponse[]> {
    const rows = await this.admins.find({
      order: { id: 'ASC' },
    });
    return rows.map((row) => this.toResponse(row));
  }

  async findOne(id: number): Promise<AdminResponse> {
    return this.toResponse(await this.findEntityOrFail(id));
  }

  async update(id: number, dto: UpdateAdminDto): Promise<AdminResponse> {
    const admin = await this.findEntityOrFail(id);

    if (dto.email && dto.email !== admin.email) {
      const existing = await this.admins.findOne({
        where: { email: dto.email },
      });
      if (existing) {
        throw new ConflictException('Email is already in use');
      }
      admin.email = dto.email;
    }

    if (dto.name !== undefined) admin.name = dto.name;
    if (dto.role !== undefined) admin.role = dto.role;
    if (dto.status !== undefined) admin.status = dto.status;
    if (dto.password !== undefined) {
      admin.passwordHash = await hash(dto.password, 10);
    }

    const saved = await this.admins.save(admin);
    return this.toResponse(saved);
  }

  async remove(id: number): Promise<void> {
    const admin = await this.findEntityOrFail(id);
    await this.admins.remove(admin);
  }

  private async findEntityOrFail(id: number): Promise<Admin> {
    const admin = await this.admins.findOne({ where: { id } });
    if (!admin) {
      throw new NotFoundException(`Admin #${id} not found`);
    }
    return admin;
  }

  private toResponse(admin: Admin): AdminResponse {
    return {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      status: admin.status,
      createdAt: admin.createdAt,
      updatedAt: admin.updatedAt,
    };
  }
}
