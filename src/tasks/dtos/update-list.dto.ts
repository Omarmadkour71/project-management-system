import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateListDto {
  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'Max Characters is 50' })
  @MinLength(3, { message: 'Min Characters is 3' })
  name: string;
}
