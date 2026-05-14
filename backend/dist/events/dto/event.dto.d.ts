import { EventType, Category } from '@prisma/client';
export declare class CreateEventDto {
    title: string;
    description: string;
    department: string;
    date: string;
    location: string;
    lat?: number;
    lng?: number;
    capacity: number;
    category: Category;
    type: EventType;
}
declare const UpdateEventDto_base: import("@nestjs/common").Type<Partial<CreateEventDto>>;
export declare class UpdateEventDto extends UpdateEventDto_base {
}
export declare class EventFilterDto {
    title?: string;
    department?: string;
    category?: Category;
    type?: EventType;
    date?: string;
    available?: string;
    page?: number;
    limit?: number;
}
export {};
