"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const event_factory_1 = require("./factories/event.factory");
const filter_strategy_1 = require("./strategies/filter.strategy");
const client_1 = require("@prisma/client");
const schedule_1 = require("@nestjs/schedule");
const realtime_gateway_1 = require("../realtime/realtime.gateway");
const notifications_service_1 = require("../notifications/notifications.service");
let EventsService = class EventsService {
    prisma;
    realtime;
    notifications;
    factoryResolver = new event_factory_1.EventFactoryResolver();
    constructor(prisma, realtime, notifications) {
        this.prisma = prisma;
        this.realtime = realtime;
        this.notifications = notifications;
    }
    async create(dto, organizerId) {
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
    async findAll(filters) {
        const { page = 1, limit = 12, title, department, category, type, date, available } = filters;
        const skip = (page - 1) * limit;
        const context = new filter_strategy_1.EventSearchContext();
        if (title)
            context.addStrategy(new filter_strategy_1.TitleFilterStrategy(), title);
        if (department)
            context.addStrategy(new filter_strategy_1.DepartmentFilterStrategy(), department);
        if (category)
            context.addStrategy(new filter_strategy_1.CategoryFilterStrategy(), category);
        if (type)
            context.addStrategy(new filter_strategy_1.EventTypeFilterStrategy(), type);
        if (date)
            context.addStrategy(new filter_strategy_1.DateFilterStrategy(), date);
        if (available === 'true')
            context.addStrategy(new filter_strategy_1.AvailabilityFilterStrategy(), 'true');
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
    async findMine(userId, role) {
        const where = role === client_1.Role.ADMIN ? {} : { organizerId: userId };
        return this.prisma.event.findMany({
            where,
            include: { _count: { select: { reservations: true, waitlists: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id) {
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
        if (!event)
            throw new common_1.NotFoundException('Event not found');
        const avgRating = event.reviews.length
            ? event.reviews.reduce((a, r) => a + r.rating, 0) / event.reviews.length
            : null;
        return { ...event, avgRating };
    }
    async assertCanEdit(id, userId, role) {
        const event = await this.prisma.event.findUnique({ where: { id } });
        if (!event)
            throw new common_1.NotFoundException('Event not found');
        if (role !== client_1.Role.ADMIN && event.organizerId !== userId) {
            throw new common_1.ForbiddenException('You can only modify your own events');
        }
        return event;
    }
    async update(id, dto, userId, role) {
        await this.assertCanEdit(id, userId, role);
        const data = { ...dto };
        if (dto.date)
            data.date = new Date(dto.date);
        if (dto.capacity !== undefined) {
            const current = await this.prisma.event.findUnique({ where: { id } });
            if (current) {
                const used = current.capacity - current.seatsLeft;
                data.seatsLeft = Math.max(0, dto.capacity - used);
            }
        }
        const updated = await this.prisma.event.update({ where: { id }, data });
        this.realtime.emitEventUpdated(id, updated);
        const reservations = await this.prisma.reservation.findMany({
            where: { eventId: id, status: 'RESERVED' },
            select: { userId: true },
        });
        await Promise.all(reservations.map((r) => this.notifications.create(r.userId, 'EVENT_UPDATED', `"${updated.title}" was updated.`)));
        return updated;
    }
    async remove(id, userId, role) {
        await this.assertCanEdit(id, userId, role);
        return this.prisma.event.delete({ where: { id } });
    }
    async closeRegistration(id, userId, role) {
        await this.assertCanEdit(id, userId, role);
        return this.prisma.event.update({ where: { id }, data: { status: client_1.EventStatus.CLOSED } });
    }
    async markCompleted(id, userId, role) {
        await this.assertCanEdit(id, userId, role);
        return this.prisma.event.update({ where: { id }, data: { status: client_1.EventStatus.COMPLETED } });
    }
    async getAttendees(id, userId, role) {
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
    async updateImage(id, imageUrl) {
        return this.prisma.event.update({ where: { id }, data: { imageUrl } });
    }
    async expireEvents() {
        const result = await this.prisma.event.updateMany({
            where: {
                date: { lt: new Date() },
                status: { in: [client_1.EventStatus.OPEN, client_1.EventStatus.CLOSED] },
            },
            data: { status: client_1.EventStatus.EXPIRED },
        });
        if (result.count > 0)
            console.log(`⏰ Auto-expired ${result.count} events`);
    }
};
exports.EventsService = EventsService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EventsService.prototype, "expireEvents", null);
exports.EventsService = EventsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        realtime_gateway_1.RealtimeGateway,
        notifications_service_1.NotificationsService])
], EventsService);
//# sourceMappingURL=events.service.js.map