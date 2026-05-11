import {
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  IsNumber,
  IsUUID,
} from 'class-validator';

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'Max Characters is 50' })
  @MinLength(3, { message: 'Min Characters is 3' })
  name: string;

  // Added for Drag-and-Drop reordering within the same column
  @IsOptional()
  @IsNumber()
  order?: number;

  // Added for moving the task to a completely new column
  @IsOptional()
  @IsUUID()
  listId?: string;
}
