import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name: string;

  @IsEmail({}, { message: 'please provide a valid email' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'password must be longer than 6 character' })
  password: string;
}
