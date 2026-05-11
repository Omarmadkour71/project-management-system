import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { IS_PUBLICE_KEY } from 'src/users/decorators/public.decorator';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private refelctor: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Checking for the Public tag
    const isPublic = this.refelctor.getAllAndOverride<boolean>(IS_PUBLICE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('please loging to access this section');
    }
    try {
      const payload = await this.jwtService.verifyAsync(token);
      request['user'] = payload;
    } catch (err) {
      throw new UnauthorizedException('Invalid or Expired Token');
    }

    return true;
  }

  private extractToken(request: Request): string | undefined {
    return request.cookies?.['access_token'];
  }
}
