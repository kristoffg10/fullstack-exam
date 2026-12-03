import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { compare } from 'bcryptjs';
import { Repository } from 'typeorm';
import { Admin } from '../entitites/admin.entity.js';
import { Employee } from '../entitites/employee.entity.js';
import type { JwtPayload } from './auth.types.js';
import type { LoginDto } from './login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Admin)
    private readonly admins: Repository<Admin>,
    @InjectRepository(Employee)
    private readonly employees: Repository<Employee>,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const account = await this.findAccountByEmail(dto.email);
    const passwordMatches = await compare(
      dto.password,
      account?.passwordHash ??
        // Dummy bcrypt hash so missing users take similar time as wrong passwords.
        '$2a$10$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ012',
    );

    if (!account || !passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (account.status !== 'active') {
      throw new UnauthorizedException('Account is inactive');
    }

    const payload: JwtPayload = {
      sub: account.id,
      email: account.email,
      role: account.role,
      type: account.type,
    };

    return {
      accessToken: await this.jwt.signAsync(payload),
      user: {
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role,
        type: account.type,
      },
    };
  }

  private async findAccountByEmail(email: string) {
    const admin = await this.admins.findOne({ where: { email } });
    if (admin) {
      return { ...admin, type: 'admin' as const };
    }

    const employee = await this.employees.findOne({ where: { email } });
    if (employee) {
      return { ...employee, type: 'employee' as const };
    }

    return null;
  }
}
