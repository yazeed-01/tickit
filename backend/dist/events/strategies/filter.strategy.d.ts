import { Prisma } from '@prisma/client';
export interface FilterStrategy {
    apply(where: Prisma.EventWhereInput, value: string): Prisma.EventWhereInput;
}
export declare class TitleFilterStrategy implements FilterStrategy {
    apply(where: Prisma.EventWhereInput, value: string): Prisma.EventWhereInput;
}
export declare class DepartmentFilterStrategy implements FilterStrategy {
    apply(where: Prisma.EventWhereInput, value: string): Prisma.EventWhereInput;
}
export declare class CategoryFilterStrategy implements FilterStrategy {
    apply(where: Prisma.EventWhereInput, value: string): Prisma.EventWhereInput;
}
export declare class EventTypeFilterStrategy implements FilterStrategy {
    apply(where: Prisma.EventWhereInput, value: string): Prisma.EventWhereInput;
}
export declare class DateFilterStrategy implements FilterStrategy {
    apply(where: Prisma.EventWhereInput, value: string): Prisma.EventWhereInput;
}
export declare class AvailabilityFilterStrategy implements FilterStrategy {
    apply(where: Prisma.EventWhereInput, _value: string): Prisma.EventWhereInput;
}
export declare class EventSearchContext {
    private strategies;
    addStrategy(strategy: FilterStrategy, value: string): this;
    buildQuery(base?: Prisma.EventWhereInput): Prisma.EventWhereInput;
}
