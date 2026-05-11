import {
  Controller,
  UseGuards,
  Body,
  Param,
  Post,
  Get,
  Patch,
  Delete,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { ListMemberGuard } from './guards/list-member.guard';
import { CreateTaskDto } from './dtos/create-task.dto';
import { UpdateTaskDto } from './dtos/update-task.dto';
import type { JwtPayload } from '../interfaces/jwt-payload.interface';
import { CurrentUser } from '../decorators/current-user.decorator';

@Controller('lists/:listId/tasks')
@UseGuards(ListMemberGuard)
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Post()
  async addTask(
    @Body() body: CreateTaskDto,
    @Param('listId') listId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return await this.tasksService.createTask(body.name, listId, user.sub);
  }

  @Get()
  async getAllTasks(@Param('listId') listId: string) {
    return await this.tasksService.getAllTasks(listId);
  }

  @Patch('/:taskId')
  async updateTask(
    @Param('taskId') taskId: string,
    @Body() attr: UpdateTaskDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return await this.tasksService.updateTask(taskId, attr, user.sub);
  }

  @Delete('/:taskId')
  async deleteTask(
    @Param('taskId') taskId: string,
    @CurrentUser() user: JwtPayload,
    @Param('listId') listId: string,
  ) {
    return await this.tasksService.deleteTask(taskId, user.sub, listId);
  }
}
