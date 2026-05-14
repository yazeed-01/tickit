import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto, UpdateEventDto, EventFilterDto } from './dto/event.dto';
import { EventFactoryResolver } from './factories/event.factory';
import {
  EventSearchContext,
  TitleFilterStrategy,
  DepartmentFilterStrategy,
  CategoryFilterStrategy,
  EventTypeFilterStrategy,
  DateFilterStrategy,
  AvailabilityFilterStrategy,
} from './strategies/filter.strategy';
import { EventStatus, Role } from '@prisma/client';
import { Cron, CronExpression } from '@nestjs/schedule';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class EventsService {
  private factoryResolver = new EventFactoryResolver();

  constructor(
    private prisma: PrismaService,
    private realtime: RealtimeGateway,
    private notifications: NotificationsService,
  ) {}

  async create(dto: CreateEventDto, organizerId: string) {
    const factory = this.factoryResolver.resolve(dto.type);
    const eventData = factory.create({
      title: dto.title,
      description: dto.description,
      department: dto.department,
      date: new Date(dto.date),
      location: dto.location,
      lat: dto.lat,
      lng: dto.lng,
      capacity: dto.capacity,
      seatsLeft: dto.capacity,
      category: dto.category,
      type: dto.type,
      organizer: { connect: { id: organizerId } },
    });

    return this.prisma.event.create({
      data: eventData,
      include: { organizer: { select: { id: true, name: true, department: true } } },
    });
  }

  async findAll(filters: EventFilterDto) {
    const { page = 1, limit = 12, title, department, category, type, date, available } = filters;
    const skip = (page - 1) * limit;

    const context = new EventSearchContext();
    if (title) context.addStrategy(new TitleFilterStrategy(), title);
    if (department) context.addStrategy(new DepartmentFilterStrategy(), department);
    if (category) context.addStrategy(new CategoryFilterStrategy(), category);
    if (type) context.addStrategy(new EventTypeFilterStrategy(), type);
    if (date) context.addStrategy(new DateFilterStrategy(), date);
    if (available === 'true') context.addStrategy(new AvailabilityFilterStrategy(), 'true');

    const where = context.buildQuery();

    const [events, total] = await Promise.all([
      this.prisma.event.findMany({
        where,
        skip,
        take: limit,
        include: {
          organizer: { select: { id: true, name: true } },
          _count: { select: { reservations: true, reviews: true } },
          reviews: { select: { rating: true } },
        },
        orderBy: { date: 'asc' },
      }),
      this.prisma.event.count({ where }),
    ]);

    const eventsWithRating = events.map((e) => ({
      ...e,
      avgRating: e.reviews.length
        ? e.reviews.reduce((a, r) => a + r.rating, 0) / e.reviews.length
        : null,
      reviews: undefined,
    }));

    return {
      data: eventsWithRating,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findMine(userId: string, role: Role) {
    const where = role === Role.ADMIN ? {} : { organizerId: userId };
    return this.prisma.event.findMany({
      where,
      include: { _count: { select: { reservations: true, waitlists: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: {
        organizer: { select: { id: true, name: true, email: true, department: true } },
        _count: { select: { reservations: true, waitlists: true } },
        reviews: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!event) throw new NotFoundException('Event not found');

    const avgRating = event.reviews.length
      ? event.reviews.reduce((a, r) => a + r.rating, 0) / event.reviews.length
      : null;

    return { ...event, avgRating };
  }

  async assertCanEdit(id: string, userId: string, role: Role) {
    const event = await this.prisma.event.findUnique({ where: { id } });
    if (!event) throw new NotFoundException('Event not found');
    if (role !== Role.ADMIN && event.organizerId !== userId) {
      throw new ForbiddenException('You can only modify your own events');
    }
    return event;
  }

  async update(id: string, dto: UpdateEventDto, userId: string, role: Role) {
    await this.assertCanEdit(id, userId, role);
    const data: any = { ...dto };
    if (dto.date) data.date = new Date(dto.date);
    // if capacity is changed, adjust seatsLeft delta safely
    if (dto.capacity !== undefined) {
      const current = await this.prisma.event.findUnique({ where: { id } });
      if (current) {
        const used = current.capacity - current.seatsLeft;
        data.seatsLeft = Math.max(0, dto.capacity - used);
      }
    }
    const updated = await this.prisma.event.update({ where: { id }, data });
    this.realtime.emitEventUpdated(id, updated);
    // notify all attendees
    const reservations = await this.prisma.reservation.findMany({
      where: { eventId: id, status: 'RESERVED' },
      select: { userId: true },
    });
    await Promise.all(
      reservations.map((r) =>
        this.notifications.create(r.userId, 'EVENT_UPDATED', `"${updated.title}" was updated.`),
      ),
    );
    return updated;
  }

  async remove(id: string, userId: string, role: Role) {
    await this.assertCanEdit(id, userId, role);
    return this.prisma.event.delete({ where: { id } });
  }

  async closeRegistration(id: string, userId: string, role: Role) {
    await this.assertCanEdit(id, userId, role);
    return this.prisma.event.update({ where: { id }, data: { status: EventStatus.CLOSED } });
  }

  async markCompleted(id: string, userId: string, role: Role) {
    await this.assertCanEdit(id, userId, role);
    return this.prisma.event.update({ where: { id }, data: { status: EventStatus.COMPLETED } });
  }

  async getAttendees(id: string, userId: string, role: Role) {
    await this.assertCanEdit(id, userId, role);
    return this.prisma.reservation.findMany({
      where: { eventId: id },
      include: {
        user: {
          select: { id: true, name: true, email: true, faculty: true, department: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async updateImage(id: string, imageUrl: string) {
    return this.prisma.event.update({ where: { id }, data: { imageUrl } });
  }

  @Cron(CronExpression.EVERY_HOUR)
  async expireEvents() {
    const result = await this.prisma.event.updateMany({
      where: {
        date: { lt: new Date() },
        status: { in: [EventStatus.OPEN, EventStatus.CLOSED] },
      },
      data: { status: EventStatus.EXPIRED },
    });
    if (result.count > 0) console.log(`⏰ Auto-expired ${result.count} events`);
  }
}
