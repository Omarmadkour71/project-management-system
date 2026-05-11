import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Workspace } from '../../workspace/entities/workspace.entity';
import { Repository } from 'typeorm';
import { WorkspaceMember } from '../../workspace/entities/workspace-member.entity';

@Injectable()
export class BoardMemberGuard implements CanActivate {
  constructor(
    @InjectRepository(Workspace) private workspaceRepo: Repository<Workspace>,
    @InjectRepository(WorkspaceMember)
    private memberRepo: Repository<WorkspaceMember>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user.sub;
    const boardId = request.params.boardId;

    if (!userId || !boardId) {
      throw new NotFoundException('Missing User or Board!');
    }

    const workspace = await this.workspaceRepo.findOne({
      where: {
        boards: {
          id: boardId,
        },
      },
    });

    if (!workspace) {
      throw new NotFoundException('Workspace Not Found!');
    }

    const membership = await this.memberRepo.findOne({
      where: {
        workspace: { id: workspace.id },
        user: { id: userId },
      },
    });

    if (!membership) {
      throw new ForbiddenException('You do not have access to do this action!');
    }

    return true;
  }
}
