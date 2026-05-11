import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateWorkspaceDto {
  @IsString()
  @IsOptional()
  @MinLength(5, { message: 'Workspace name must be longer than 5 characters' })
  @MaxLength(50, {
    message: 'Workspace name must be shorter than 50 characters',
  })
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000, { message: 'Exceeded Character limit' })
  description: string;
}
