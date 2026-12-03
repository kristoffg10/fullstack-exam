import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { AdminsService } from './admins.service.js';
import { AdminDto } from './dto/admin.dto.js';
import { UpdateAdminDto } from './dto/update-admin.dto.js';

/**
 * Admin CRUD — JWT required, and only account type "admin" may manage admins.
 * Order matters: JwtAuthGuard authenticates first, then RolesGuard authorizes.
 */
@Controller('admins')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminsController {
  constructor(private readonly admins: AdminsService) {}

  @Post()
  create(@Body() dto: AdminDto) {
    return this.admins.create(dto);
  }

  @Get()
  findAll() {
    return this.admins.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.admins.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAdminDto,
  ) {
    return this.admins.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.admins.remove(id);
  }
}
