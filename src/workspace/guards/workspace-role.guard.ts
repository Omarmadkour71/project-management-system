import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  WorkspaceMember,
  WorkspaceRole,
} from '../entities/workspace-member.entity';
import { Repository } from 'typeorm';

@Injectable()
export class WorkspaceRoleGuard implements CanActivate {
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

    if (!membership || membership.role !== WorkspaceRole.ADMIN) {
      throw new UnauthorizedException('You are not an admin');
    }
    return true;
  }
}
