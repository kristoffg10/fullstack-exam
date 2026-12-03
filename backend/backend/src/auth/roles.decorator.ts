import { SetMetadata } from '@nestjs/common';
import type { AuthUser } from './auth.types.js';

/** Metadata key read by RolesGuard to know which account types may enter a route. */
export const ROLES_KEY = 'roles';

/**
 * Marks a handler/controller so only JWT users whose `type` is in this list
 * can proceed. Example: `@Roles('admin')` blocks employees from admin CRUD.
 */
export const Roles = (...roles: Array<AuthUser['type']>) =>
  SetMetadata(ROLES_KEY, roles);
