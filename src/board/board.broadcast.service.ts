import { Injectable } from '@nestjs/common';
import { BoardGateway } from './board.gateway';
import { OnEvent } from '@nestjs/event-emitter';
import { AuditEvent } from '../audit/events/audit.event';

@Injectable()
export class BoardBroadcastService {
  constructor(private boardGateway: BoardGateway) {}

  @OnEvent('list.created')
  handleListCreated(payload: AuditEvent) {
    const roomName = `Board_${payload.details.boardId}`;
    console.log(
      `User ${payload.userId} Created A new List: ${payload.details.name}`,
    );
    console.log(`Board ID: ${payload.details.boardId}`);
    this.boardGateway.server.to(roomName).emit('listCreatedOnServer', payload);
  }

  @OnEvent('list.deleted')
  handleListDeleted(payload: AuditEvent) {
    const roomName = `Board_${payload.details.boardId}`;
    console.log(
      `User ${payload.userId} Deleted a List: ${payload.details.name}`,
    );
    console.log(`Board ID: ${payload.details.boardId}`);
    this.boardGateway.server.to(roomName).emit('listDeletedOnServer', payload);
  }

  @OnEvent('task.created')
  handleTaskCreated(payload: AuditEvent) {
    const roomName = `Board_${payload.details.boardId}`;
    console.log(
      `User ${payload.userId} created a new task: ${payload.details.name}`,
    );
    console.log(`Board ID: ${payload.details.boardId}`);
    this.boardGateway.server.to(roomName).emit('taskCreatedOnServer', payload);
  }

  @OnEvent('task.moved')
  handleTaskMoved(payload: AuditEvent) {
    const roomName = `Board_${payload.details.boardId}`;
    console.log(
      `User ${payload.userId} moved a task: ${payload.details.name} to: ${payload.details.newListId}`,
    );
    console.log(`Board ID: ${payload.details.boardId}`);
    this.boardGateway.server.to(roomName).emit('taskMovedOnServer', payload);
  }

  @OnEvent('task.deleted')
  handleTaskdeleted(payload: AuditEvent) {
    const roomName = `Board_${payload.details.boardId}`;
    console.log(
      `User ${payload.userId} Deleted a task: ${payload.details.name}`,
    );
    console.log(`Board ID: ${payload.details.boardId}`);
    this.boardGateway.server.to(roomName).emit('taskDeletedOnServer', payload);
  }
}
