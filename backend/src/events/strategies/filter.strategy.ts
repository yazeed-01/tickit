import { Prisma } from '@prisma/client';

// ─── Strategy Interface ───────────────────────────────────────────────────────

export interface FilterStrategy {
  apply(where: Prisma.EventWhereInput, value: string): Prisma.EventWhereInput;
}

// ─── Concrete Strategies ──────────────────────────────────────────────────────

export class TitleFilterStrategy implements FilterStrategy {
  apply(where: Prisma.EventWhereInput, value: string): Prisma.EventWhereInput {
    return { ...where, title: { contains: value, mode: 'insensitive' } };
  }
}

export class DepartmentFilterStrategy implements FilterStrategy {
  apply(where: Prisma.EventWhereInput, value: string): Prisma.EventWhereInput {
    return { ...where, department: { contains: value, mode: 'insensitive' } };
  }
}

export class CategoryFilterStrategy implements FilterStrategy {
  apply(where: Prisma.EventWhereInput, value: string): Prisma.EventWhereInput {
    return { ...where, category: value as any };
  }
}

export class EventTypeFilterStrategy implements FilterStrategy {
  apply(where: Prisma.EventWhereInput, value: string): Prisma.EventWhereInput {
    return { ...where, type: value as any };
  }
}

export class DateFilterStrategy implements FilterStrategy {
  apply(where: Prisma.EventWhereInput, value: string): Prisma.EventWhereInput {
    const date = new Date(value);
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    return { ...where, date: { gte: date, lt: nextDay } };
  }
}

export class AvailabilityFilterStrategy implements FilterStrategy {
  apply(where: Prisma.EventWhereInput, _value: string): Prisma.EventWhereInput {
    return { ...where, seatsLeft: { gt: 0 } };
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

export class EventSearchContext {
  private strategies: { strategy: FilterStrategy; value: string }[] = [];

  addStrategy(strategy: FilterStrategy, value: string): this {
    this.strategies.push({ strategy, value });
    return this;
  }

  buildQuery(base: Prisma.EventWhereInput = {}): Prisma.EventWhereInput {
    return this.strategies.reduce(
      (where, { strategy, value }) => strategy.apply(where, value),
      base,
    );
  }
}
