import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { WorkspaceService } from './workspace.service';
import { CreateWorkspaceDto } from './dtos/create-workspace.dto';
import { UpdateWorkspaceDto } from './dtos/update-workspace.dto';
import { CurrentUser } from '../decorators/current-user.decorator';
import type { JwtPayload } from '../interfaces/jwt-payload.interface';
import { WorkspaceRoleGuard } from './guards/workspace-role.guard';
import { InviteUserDto } from './dtos/invite-user.dto';

@Controller('workspaces')
export class WorkspaceController {
  constructor(private workspaceService: WorkspaceService) {}

  @Post()
  create(@Body() body: CreateWorkspaceDto, @CurrentUser() user: JwtPayload) {
    return this.workspaceService.createWorkspace(
      body.name,
      body.description,
      user.sub,
    );
  }

  @Get()
  readAll() {
    return this.workspaceService.getAll();
  }

  @Get('/me')
  getMyWorkspaces(@CurrentUser() user: JwtPayload) {
    return this.workspaceService.getMyWorkspace(user.sub);
  }

  @Get('/:id')
  async readOne(@Param('id') id: string) {
    const workspace = await this.workspaceService.getOneById(id);
    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }

    return workspace;
  }

  @Patch('/:id')
  @UseGuards(WorkspaceRoleGuard)
  updateOne(@Param('id') id: string, @Body() attr: UpdateWorkspaceDto) {
    return this.workspaceService.updateWorkspace(id, attr);
  }

  @Delete('/:id')
  @UseGuards(WorkspaceRoleGuard)
  deleteOne(@Param('id') id: string) {
    return this.workspaceService.deleteWorkspace(id);
  }

  @Post('/:id/members')
  @UseGuards(WorkspaceRoleGuard)
  inviteUser(@Body() body: InviteUserDto, @Param('id') workspaceId: string) {
    return this.workspaceService.addMemberToWorkspace(body.email, workspaceId);
  }

  @Patch('/:id/members/:userId')
  @UseGuards(WorkspaceRoleGuard)
  promoteAdmin(
    @Param('id') workspaceId: string,
    @Param('userId') userId: string,
  ) {
    return this.workspaceService.promoteUserToAdmin(userId, workspaceId);
  }

  @Delete('/:id/members/:userId')
  @UseGuards(WorkspaceRoleGuard)
  kickMember(
    @Param('id') workspaceId: string,
    @Param('userId') userId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.workspaceService.removeUserFromWorkspace(
      userId,
      workspaceId,
      user.sub,
    );
  }
}
