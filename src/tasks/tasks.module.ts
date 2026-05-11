import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task } from './entities/tasks.entity';
import { List } from './entities/lists.entity';
import { ListsService } from './lists.service';
import { WorkspaceModule } from '../workspace/workspace.module';
import { ListsController } from './lists.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Task, List]), WorkspaceModule],
  providers: [TasksService, ListsService],
  controllers: [TasksController, ListsController],
})
export class TasksModule {}
