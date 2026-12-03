import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Admin } from '../entitites/admin.entity.js';
import { SeedService } from './seed.service.js';

/** Boots SeedService so a default admin exists for first login. */
@Module({
  imports: [TypeOrmModule.forFeature([Admin])],
  providers: [SeedService],
})
export class SeedModule {}
