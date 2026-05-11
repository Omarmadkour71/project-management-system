import { IsString, MaxLength, MinLength, IsOptional } from 'class-validator';

export class UpdateBoardDto {
  @IsString()
  @IsOptional()
  @MaxLength(80, { message: 'Exceeded Character limit' })
  @MinLength(3, { message: 'A name should be longer than 3 characters' })
  name: string;

  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Exceeded Character limit' })
  description: string;
}
