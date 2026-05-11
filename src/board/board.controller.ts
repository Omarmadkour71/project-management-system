import {
  Body,
  Controller,
  Param,
  Post,
  UseGuards,
  Get,
  Patch,
  Delete,
} from '@nestjs/common';
import { BoardService } from './board.service';
import { WorkspaceRoleGuard } from '../workspace/guards/workspace-role.guard';
import { CreateBoardDto } from './dtos/create-board.dto';
import { WorkspaceMemberGuard } from '../workspace/guards/workspace-member.guard';
import { UpdateBoardDto } from './dtos/update-board.dto';

@Controller('workspaces/:id/boards')
export class BoardController {
  constructor(private boardService: BoardService) {}

  @Post()
  @UseGuards(WorkspaceRoleGuard)
  createBoard(@Body() body: CreateBoardDto, @Param('id') workspaceId: string) {
    return this.boardService.createBoard(
      workspaceId,
      body.name,
      body.description,
    );
  }

  @Get()
  @UseGuards(WorkspaceMemberGuard)
  getAllBoards(@Param('id') workspaceId: string) {
    return this.boardService.getAllBoards(workspaceId);
  }

  @Get('/:boardId')
  @UseGuards(WorkspaceMemberGuard)
  getBoard(@Param('boardId') boardId: string) {
    return this.boardService.getOneBoardById(boardId);
  }

  @Patch('/:boardId')
  @UseGuards(WorkspaceRoleGuard)
  updateBoard(@Param('boardId') boardId: string, @Body() attr: UpdateBoardDto) {
    return this.boardService.updateBoard(boardId, attr);
  }

  @Delete('/:boardId')
  @UseGuards(WorkspaceRoleGuard)
  deleteBoard(@Param('boardId') boardId: string) {
    return this.boardService.deleteBoard(boardId);
  }
}
