export class AuditEvent {
  constructor(
    public readonly userId: string,
    public readonly action: string,
    public readonly entityId: string,
    public readonly entityType: string,
    public readonly details: Record<string, any>,
  ) {}
}
