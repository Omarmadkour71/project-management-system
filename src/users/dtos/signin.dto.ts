import { IsEmail, IsString, MinLength } from 'class-validator';

export class SignInDto {
  @IsEmail({}, { message: 'please provide a valid email' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'password must be longer than 6 character' })
  password: string;
}
