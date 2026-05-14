import { EventType, Prisma } from '@prisma/client';

// ─── Abstract Factory ─────────────────────────────────────────────────────────

export abstract class AbstractEventFactory {
  abstract getType(): EventType;
  abstract validateSpecificFields(data: Prisma.EventCreateInput): void;

  create(data: Prisma.EventCreateInput): Prisma.EventCreateInput {
    this.validateSpecificFields(data);
    return { ...data, type: this.getType() };
  }
}

// ─── Concrete Factories ───────────────────────────────────────────────────────

export class WorkshopFactory extends AbstractEventFactory {
  getType(): EventType { return EventType.WORKSHOP; }
  validateSpecificFields(_data: Prisma.EventCreateInput): void {
    // Workshops must have a defined capacity (already required in DTO)
  }
}

export class SeminarFactory extends AbstractEventFactory {
  getType(): EventType { return EventType.SEMINAR; }
  validateSpecificFields(_data: Prisma.EventCreateInput): void {
    // Seminars are educational — category validation handled at DTO level
  }
}

export class ClubSocialFactory extends AbstractEventFactory {
  getType(): EventType { return EventType.CLUB_SOCIAL; }
  validateSpecificFields(_data: Prisma.EventCreateInput): void {
    // Club socials require a department
  }
}

export class SportsActivityFactory extends AbstractEventFactory {
  getType(): EventType { return EventType.SPORTS_ACTIVITY; }
  validateSpecificFields(_data: Prisma.EventCreateInput): void {
    // Sports activities default to SPORTS category if not set
  }
}

// ─── Factory Resolver ─────────────────────────────────────────────────────────

export class EventFactoryResolver {
  private factories: Map<EventType, AbstractEventFactory>;

  constructor() {
    this.factories = new Map([
      [EventType.WORKSHOP, new WorkshopFactory()],
      [EventType.SEMINAR, new SeminarFactory()],
      [EventType.CLUB_SOCIAL, new ClubSocialFactory()],
      [EventType.SPORTS_ACTIVITY, new SportsActivityFactory()],
    ]);
  }

  resolve(type: EventType): AbstractEventFactory {
    const factory = this.factories.get(type);
    if (!factory) throw new Error(`No factory found for event type: ${type}`);
    return factory;
  }
}
