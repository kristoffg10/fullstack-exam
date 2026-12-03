import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { Admin } from '../entitites/admin.entity.js';
import { Employee } from '../entitites/employee.entity.js';
import type { AuthUser, JwtPayload } from './auth.types.js';

export type { AuthUser, JwtPayload } from './auth.types.js';


@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    @InjectRepository(Admin)
    private readonly admins: Repository<Admin>,
    @InjectRepository(Employee)
    private readonly employees: Repository<Employee>,
  ) {
    const secret = config.getOrThrow<string>('JWT_SECRET');
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: JwtPayload): Promise<AuthUser> {
    const user =
      payload.type === 'admin'
        ? await this.admins.findOne({ where: { id: payload.sub } })
        : await this.employees.findOne({ where: { id: payload.sub } });

    if (!user || user.status !== 'active') {
      throw new UnauthorizedException('Invalid or expired token');
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
      type: payload.type,
    };
  }
}
