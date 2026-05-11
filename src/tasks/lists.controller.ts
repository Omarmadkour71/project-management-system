import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ListsService } from './lists.service';
import { BoardMemberGuard } from './guards/board-member.guard';
import { CreateListDto } from './dtos/create-list.dto';
import { UpdateListDto } from './dtos/update-list.dto';
import { CurrentUser } from '../decorators/current-user.decorator';
import type { JwtPayload } from '../interfaces/jwt-payload.interface';

@Controller('boards/:boardId/lists')
@UseGuards(BoardMemberGuard)
export class ListsController {
  constructor(private listsService: ListsService) {}

  @Post()
  addNewList(
    @Body() body: CreateListDto,
    @Param('boardId') boardId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.listsService.createList(body.name, boardId, user.sub);
  }

  @Get()
  getAllLists(@Param('boardId') boardId: string) {
    return this.listsService.getAllLists(boardId);
  }

  @Patch('/:listId')
  updateList(@Body() attr: UpdateListDto, @Param('listId') listId: string) {
    return this.listsService.updateList(listId, attr);
  }

  @Delete('/:listId')
  deleteList(
    @Param('listId') listId: string,
    @CurrentUser() user: JwtPayload,
    @Param('boardId') boardId: string,
  ) {
    return this.listsService.deleteList(listId, user.sub, boardId);
  }
}
