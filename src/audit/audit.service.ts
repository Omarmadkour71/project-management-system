import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { AuditEvent } from './events/audit.event';
import { InjectRepository } from '@nestjs/typeorm';
import { Audit } from './entity/audit.entity';
import { Repository } from 'typeorm';

@Injectable()
export class AuditService {
  constructor(@InjectRepository(Audit) private auditRepo: Repository<Audit>) {}

  @OnEvent('**')
  async saveAllEvents(payload: AuditEvent) {
    const newLog = this.auditRepo.create({
      userId: payload.userId,
      action: payload.action,
      entityId: payload.entityId,
      entityType: payload.entityType,
      details: payload.details,
    });

    return await this.auditRepo.save(newLog);
  }
}
