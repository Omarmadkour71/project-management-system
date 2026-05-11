import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Board } from './entities/board.entity';
import { Repository } from 'typeorm';

@Injectable()
export class BoardService {
  constructor(@InjectRepository(Board) private boardRepo: Repository<Board>) {}

  async createBoard(
    workspaceId: string,
    name: string,
    description: string | undefined,
  ) {
    const board = this.boardRepo.create({
      name,
      description,
      workspace: { id: workspaceId },
    });
    return await this.boardRepo.save(board);
  }

  async getAllBoards(workspaceId: string) {
    return await this.boardRepo.find({
      where: { workspace: { id: workspaceId } },
    });
  }

  async getOneBoardById(boardId: string) {
    const board = await this.boardRepo.findOne({ where: { id: boardId } });
    if (!board) {
      throw new NotFoundException('Board not Found!');
    }
    return board;
  }

  async updateBoard(boardId: string, attr: Partial<Board>) {
    const board = await this.getOneBoardById(boardId);
    Object.assign(board, attr);
    return await this.boardRepo.save(board);
  }

  async deleteBoard(boardId: string) {
    const board = await this.getOneBoardById(boardId);
    return await this.boardRepo.remove(board);
  }
}
