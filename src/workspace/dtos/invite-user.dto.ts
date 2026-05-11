import { IsEmail } from 'class-validator';

export class InviteUserDto {
  @IsEmail({}, { message: 'please provide a valid email' })
  email: string;
}
