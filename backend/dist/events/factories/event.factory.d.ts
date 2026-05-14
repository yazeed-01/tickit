import { EventType, Prisma } from '@prisma/client';
export declare abstract class AbstractEventFactory {
    abstract getType(): EventType;
    abstract validateSpecificFields(data: Prisma.EventCreateInput): void;
    create(data: Prisma.EventCreateInput): Prisma.EventCreateInput;
}
export declare class WorkshopFactory extends AbstractEventFactory {
    getType(): EventType;
    validateSpecificFields(_data: Prisma.EventCreateInput): void;
}
export declare class SeminarFactory extends AbstractEventFactory {
    getType(): EventType;
    validateSpecificFields(_data: Prisma.EventCreateInput): void;
}
export declare class ClubSocialFactory extends AbstractEventFactory {
    getType(): EventType;
    validateSpecificFields(_data: Prisma.EventCreateInput): void;
}
export declare class SportsActivityFactory extends AbstractEventFactory {
    getType(): EventType;
    validateSpecificFields(_data: Prisma.EventCreateInput): void;
}
export declare class EventFactoryResolver {
    private factories;
    constructor();
    resolve(type: EventType): AbstractEventFactory;
}
