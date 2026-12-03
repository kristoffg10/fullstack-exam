import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'bcryptjs';
import { Repository } from 'typeorm';
import { Admin } from '../entitites/admin.entity.js';

/**
 * Seeds a default admin on startup when the admin table is empty.
 * Solves the chicken-and-egg problem: you need an admin to call POST /admins,
 * but you can't create one without already being logged in.
 *
 * Default credentials (change in production):
 *   email:    admin@example.com
 *   password: admin1234
 */
@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(Admin)
    private readonly admins: Repository<Admin>,
  ) {}

  async onModuleInit() {
    const count = await this.admins.count();
    if (count > 0) {
      return; // Database already has admins — do not re-seed.
    }

    const admin = this.admins.create({
      name: 'Default Admin',
      email: 'admin@example.com',
      role: 'superadmin',
      status: 'active',
      passwordHash: await hash('admin1234', 10),
    });

    await this.admins.save(admin);
    this.logger.log(
      'Seeded default admin: admin@example.com / admin1234 (change in production)',
    );
  }
}
