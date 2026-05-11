import {
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { WorkspaceMember } from '../entities/workspace-member.entity';
import { Repository } from 'typeorm';

export class WorkspaceMemberGuard implements CanActivate {
  constructor(
    @InjectRepository(WorkspaceMember)
    private memberRepo: Repository<WorkspaceMember>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user.sub;
    const workspaceId = request.params.id;

    if (!userId || !workspaceId) {
      throw new UnauthorizedException('Missing User or Workspace');
    }
    const membership = await this.memberRepo.findOne({
      where: { workspace: { id: workspaceId }, user: { id: userId } },
    });

    if (!membership) {
      throw new UnauthorizedException('You are not a member of this workspace');
    }
    return true;
  }
}
