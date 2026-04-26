import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Workspace } from './entities/workspace.entity';
import { Repository } from 'typeorm';
import {
  WorkspaceMember,
  WorkspaceRole,
} from './entities/workspace-member.entity';
import { User } from 'src/users/users.entity';

@Injectable()
export class WorkspaceService {
  constructor(
    @InjectRepository(Workspace) private workspaceRepo: Repository<Workspace>,
    @InjectRepository(WorkspaceMember)
    private memberRepo: Repository<WorkspaceMember>,
  ) {}

  async createWorkspace(
    name: string,
    description: string | undefined,
    user: User,
  ) {
    const workspace = this.workspaceRepo.create({ name, description });
    const savedWorkspace = await this.workspaceRepo.save(workspace);

    const member = this.memberRepo.create({
      role: WorkspaceRole.ADMIN,
      user,
      workspace: savedWorkspace,
    });

    await this.memberRepo.save(member);

    return savedWorkspace;
  }

  async getAll() {
    return await this.workspaceRepo.find();
  }

  async getOneByName(name: string) {
    return await this.workspaceRepo.findOne({ where: { name } });
  }

  async getOneById(id: string) {
    return await this.workspaceRepo.findOne({ where: { id } });
  }

  async updateWorkspace(id: string, attr: Partial<Workspace>) {
    const workspace = await this.getOneById(id);

    if (!workspace) {
      throw new NotFoundException('Invalid Id, Workspace Not found');
    }

    Object.assign(workspace, attr);
    return this.workspaceRepo.save(workspace);
  }

  async deleteWorkspace(id: string) {
    const workspace = await this.getOneById(id);

    if (!workspace) {
      throw new NotFoundException('Invalid Id, Workspace Not found');
    }

    return this.workspaceRepo.remove(workspace);
  }
}
