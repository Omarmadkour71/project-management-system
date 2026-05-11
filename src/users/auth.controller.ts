import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import { RegisterDto } from './dtos/register.dto';
import { AuthService } from './auth.service';
import { SignInDto } from './dtos/signin.dto';
import type { Response } from 'express';
import { Public } from './decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('/register')
  @Public()
  async register(
    @Body() body: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.signUp(body);
    this.setCookie(res, result.access_token);
    return result.user;
  }

  @Post('/signin')
  @Public()
  @HttpCode(HttpStatus.OK)
  async signin(
    @Body() body: SignInDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.signIn(body);
    this.setCookie(res, result.access_token);
    return result.user;
  }

  private setCookie(res: Response, token: string) {
    res.cookie('access_token', token, {
      httpOnly: true, // JavaScript cannot access this cookie
      secure: process.env.NODE_ENV === 'production', // Requires HTTPS in production
      sameSite: 'strict', // Protects against CSRF attacks
      maxAge: 30 * 24 * 60 * 60 * 1000, // Matches the 30 days we set in the JwtModule
    });
  }
}
