import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Workspace } from './entities/workspace.entity';
import { Repository } from 'typeorm';
import {
  WorkspaceMember,
  WorkspaceRole,
} from './entities/workspace-member.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class WorkspaceService {
  constructor(
    @InjectRepository(Workspace) private workspaceRepo: Repository<Workspace>,
    @InjectRepository(WorkspaceMember)
    private memberRepo: Repository<WorkspaceMember>,
    private usersService: UsersService,
  ) {}

  async createWorkspace(
    name: string,
    description: string | undefined,
    userId: string,
  ) {
    const workspace = this.workspaceRepo.create({ name, description });
    const savedWorkspace = await this.workspaceRepo.save(workspace);

    const member = this.memberRepo.create({
      role: WorkspaceRole.ADMIN,
      user: { id: userId },
      workspace: savedWorkspace,
    });

    await this.memberRepo.save(member);

    return savedWorkspace;
  }

  async getAll() {
    return await this.workspaceRepo.find();
  }

  getMyWorkspace(userId: string) {
    return this.workspaceRepo.find({
      where: { members: { user: { id: userId } } },
    });
  }

  async getOneByName(name: string) {
    return await this.workspaceRepo.findOne({ where: { name } });
  }

  async getOneById(id: string) {
    const workspace = await this.workspaceRepo.findOne({
      where: { id },
      relations: ['members', 'members.user'],
    });
    if (!workspace) {
      throw new NotFoundException('workspace not found');
    }
    return workspace;
  }

  async updateWorkspace(id: string, attr: Partial<Workspace>) {
    const workspace = await this.getOneById(id);

    Object.assign(workspace, attr);
    return this.workspaceRepo.save(workspace);
  }

  async deleteWorkspace(id: string) {
    const workspace = await this.getOneById(id);
    return this.workspaceRepo.remove(workspace);
  }

  async addMemberToWorkspace(email: string, workspaceId: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new NotFoundException('user not found!');
    }

    const existingMember = await this.memberRepo.findOne({
      where: { workspace: { id: workspaceId }, user: { id: user.id } },
    });
    if (existingMember) {
      throw new ConflictException('user is already a member of this workspace');
    }

    const newMember = this.memberRepo.create({
      user: { id: user.id },
      workspace: { id: workspaceId },
      role: WorkspaceRole.MEMBER,
    });

    return await this.memberRepo.save(newMember);
  }

  async promoteUserToAdmin(userId: string, workspaceId: string) {
    const member = await this.memberRepo.findOne({
      where: {
        user: { id: userId },
        workspace: { id: workspaceId },
      },
    });

    if (!member) {
      throw new NotFoundException('this user is not a member of the workspace');
    }
    if (member.role === WorkspaceRole.ADMIN) {
      return member;
    }

    member.role = WorkspaceRole.ADMIN;
    return await this.memberRepo.save(member);
  }

  async removeUserFromWorkspace(
    userIdToRemove: string,
    workspaceId: string,
    currentUserId: string,
  ) {
    if (userIdToRemove === currentUserId) {
      throw new ConflictException(
        'you cannot remove yourself from the workspace',
      );
    }

    const member = await this.memberRepo.findOne({
      where: {
        user: { id: userIdToRemove },
        workspace: { id: workspaceId },
      },
    });

    if (!member) {
      throw new NotFoundException('this user is not a member of the workspace');
    }

    return await this.memberRepo.remove(member);
  }
}
