import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { List } from './entities/lists.entity';
import { Repository } from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditEvent } from '../audit/events/audit.event';

@Injectable()
export class ListsService {
  constructor(
    @InjectRepository(List) private listRepo: Repository<List>,
    private eventEmitter: EventEmitter2,
  ) {}

  async createList(name: string, boardId: string, userId: string) {
    const highestList = await this.listRepo.findOne({
      where: { board: { id: boardId } },
      order: { order: 'DESC' },
    });

    const newOrder = highestList ? highestList.order + 1000 : 1000;

    const newList = this.listRepo.create({
      name,
      order: newOrder,
      board: { id: boardId },
    });

    const savedList = await this.listRepo.save(newList);

    const eventPayload = new AuditEvent(
      userId,
      'LIST_CREATED',
      savedList.id,
      'List',
      { name: savedList.name, boardId: boardId },
    );

    this.eventEmitter.emit('list.created', eventPayload);

    return savedList;
  }

  async getAllLists(boardId: string) {
    return await this.listRepo.find({
      where: { board: { id: boardId } },
      order: { order: 'ASC' },
    });
  }

  async getListById(listId: string) {
    const list = await this.listRepo.findOne({
      where: { id: listId },
    });

    if (!list) {
      throw new NotFoundException('List not found');
    }

    return list;
  }

  async updateList(listId: string, attr: Partial<List>) {
    const list = await this.getListById(listId);
    Object.assign(list, attr);

    return await this.listRepo.save(list);
  }

  async deleteList(listId: string, userId: string, boardId: string) {
    const list = await this.getListById(listId);
    const listName = list.name;
    const deletedList = await this.listRepo.remove(list);

    const eventPayload = new AuditEvent(
      userId,
      'LIST_DELETED',
      listId,
      'List',
      { name: listName, boardId: boardId },
    );
    this.eventEmitter.emit('list.deleted', eventPayload);

    return deletedList;
  }
}
