import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Task } from './entities/tasks.entity';
import { Repository } from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditEvent } from '../audit/events/audit.event';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private taskRepo: Repository<Task>,
    private eventEmitter: EventEmitter2,
  ) {}

  async createTask(name: string, listId: string, userId: string) {
    const highestOrder = await this.taskRepo.findOne({
      where: { list: { id: listId } },
      order: { order: 'DESC' },
    });

    const newOrder = highestOrder ? highestOrder.order + 1000 : 1000;

    const newTask = this.taskRepo.create({
      name,
      order: newOrder,
      list: { id: listId },
    });
    const savedtask = await this.taskRepo.save(newTask);

    const fullTask = await this.taskRepo.findOne({
      where: { id: savedtask.id },
      relations: ['list', 'list.board'],
    });

    const eventPayload = new AuditEvent(
      userId,
      'TASK_CREATED',
      savedtask.id,
      'Task',
      { name: savedtask.name, boardId: fullTask?.list.board.id },
    );
    this.eventEmitter.emit('task.created', eventPayload);

    return savedtask;
  }

  async getTaskById(taskId: string, listId: string) {
    const task = await this.taskRepo.findOne({
      where: { id: taskId, list: { id: listId } },
      relations: ['list', 'list.board'],
    });
    if (!task) {
      throw new NotFoundException('Task not found!');
    }

    return task;
  }

  async getAllTasks(listId: string) {
    return await this.taskRepo.find({
      where: { list: { id: listId } },
      order: { order: 'ASC' },
    });
  }

  async updateTask(
    taskId: string,
    attr: Partial<Task> & { listId?: string },
    userId: string,
  ) {
    const task = await this.taskRepo.findOne({
      where: { id: taskId },
      relations: ['list', 'list.board'],
    });

    if (!task) {
      throw new NotFoundException('Task not found!');
    }

    const oldListId = task.list.id;
    const boardId = task.list.board.id;
    let isMoved = false;

    if (attr.listId && attr.listId !== oldListId) {
      task.list = { id: attr.listId } as any;
      delete attr.listId;
      isMoved = true;
    }

    Object.assign(task, attr);
    const savedTask = await this.taskRepo.save(task);

    if (isMoved) {
      this.eventEmitter.emit(
        'task.moved',
        new AuditEvent(userId, 'TASK_MOVED', task.id, 'Task', {
          oldListId: oldListId,
          newListId: task.list.id,
          boardId: boardId,
        }),
      );
    }

    return savedTask;
  }

  async deleteTask(taskId: string, userId: string, listId: string) {
    const task = await this.getTaskById(taskId, listId);
    const taskName = task.name;
    const boardId = task.list.board.id;
    const removedTask = await this.taskRepo.remove(task);

    const eventPayload = new AuditEvent(
      userId,
      'TASK_DELETED',
      taskId,
      'Task',
      { name: taskName, boardId: boardId },
    );
    this.eventEmitter.emit('task.deleted', eventPayload);

    return removedTask;
  }
}
