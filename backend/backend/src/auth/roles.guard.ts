import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthUser } from './auth.types.js';
import { ROLES_KEY } from './roles.decorator.js';

/**
 * Role-based access control (RBAC).
 * Runs after JwtAuthGuard: the request already has `user` from the JWT strategy.
 * If the route has `@Roles(...)`, the user's `type` must be one of those roles.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<
      Array<AuthUser['type']>
    >(ROLES_KEY, [context.getHandler(), context.getClass()]);

    // No @Roles() on the route → any authenticated user is allowed.
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{ user?: AuthUser }>();
    const user = request.user;

    if (!user || !requiredRoles.includes(user.type)) {
      throw new ForbiddenException(
        'You do not have permission to access this resource',
      );
    }

    return true;
  }
}
