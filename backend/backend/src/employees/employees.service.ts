import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'bcryptjs';
import { Repository } from 'typeorm';
import { Employee } from '../entitites/employee.entity.js';
import { EmployeeDto } from './dto/employee.dto.js';
import { UpdateEmployeeDto } from './dto/update-employee.dto.js';

type EmployeeResponse = {
  id: number;
  name: string;
  email: string;
  department: string;
  role: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private readonly employees: Repository<Employee>,
  ) {}

  async create(dto: EmployeeDto): Promise<EmployeeResponse> {
    const existing = await this.employees.findOne({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Email is already in use');
    }

    const employee = this.employees.create({
      name: dto.name,
      email: dto.email,
      department: dto.department,
      role: dto.role,
      passwordHash: await hash(dto.password, 10),
      status: 'active',
    });

    const saved = await this.employees.save(employee);
    return this.toResponse(saved);
  }

  async findAll(): Promise<EmployeeResponse[]> {
    const rows = await this.employees.find({
      order: { id: 'ASC' },
    });
    return rows.map((row) => this.toResponse(row));
  }

  async findOne(id: number): Promise<EmployeeResponse> {
    return this.toResponse(await this.findEntityOrFail(id));
  }

  async update(
    id: number,
    dto: UpdateEmployeeDto,
  ): Promise<EmployeeResponse> {
    const employee = await this.findEntityOrFail(id);

    if (dto.email && dto.email !== employee.email) {
      const existing = await this.employees.findOne({
        where: { email: dto.email },
      });
      if (existing) {
        throw new ConflictException('Email is already in use');
      }
      employee.email = dto.email;
    }

    if (dto.name !== undefined) employee.name = dto.name;
    if (dto.department !== undefined) employee.department = dto.department;
    if (dto.role !== undefined) employee.role = dto.role;
    if (dto.status !== undefined) employee.status = dto.status;
    if (dto.password !== undefined) {
      employee.passwordHash = await hash(dto.password, 10);
    }

    const saved = await this.employees.save(employee);
    return this.toResponse(saved);
  }

  async remove(id: number): Promise<void> {
    const employee = await this.findEntityOrFail(id);
    await this.employees.remove(employee);
  }

  private async findEntityOrFail(id: number): Promise<Employee> {
    const employee = await this.employees.findOne({ where: { id } });
    if (!employee) {
      throw new NotFoundException(`Employee #${id} not found`);
    }
    return employee;
  }

  private toResponse(employee: Employee): EmployeeResponse {
    return {
      id: employee.id,
      name: employee.name,
      email: employee.email,
      department: employee.department,
      role: employee.role,
      status: employee.status,
      createdAt: employee.createdAt,
      updatedAt: employee.updatedAt,
    };
  }
}
