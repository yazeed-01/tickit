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
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let AnalyticsService = class AnalyticsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getEventStats(eventId, userId, role) {
        const event = await this.prisma.event.findUnique({ where: { id: eventId } });
        if (!event)
            throw new common_1.ForbiddenException('Event not found');
        if (role !== client_1.Role.ADMIN && event.organizerId !== userId) {
            throw new common_1.ForbiddenException('Not your event');
        }
        const reservations = await this.prisma.reservation.findMany({
            where: { eventId },
            include: { user: { select: { department: true, faculty: true } } },
        });
        const total = reservations.length;
        const cancelled = reservations.filter((r) => r.status === 'CANCELLED').length;
        const attended = reservations.filter((r) => r.status === 'ATTENDED').length;
        const absent = reservations.filter((r) => r.status === 'ABSENT').length;
        const active = reservations.filter((r) => r.status === 'RESERVED').length;
        const facultyBreakdown = reservations.reduce((acc, r) => {
            const k = r.user.faculty || 'Unknown';
            acc[k] = (acc[k] || 0) + 1;
            return acc;
        }, {});
        const deptBreakdown = reservations.reduce((acc, r) => {
            const k = r.user.department || 'Unknown';
            acc[k] = (acc[k] || 0) + 1;
            return acc;
        }, {});
        const byDay = reservations.reduce((acc, r) => {
            const day = r.createdAt.toISOString().slice(0, 10);
            acc[day] = (acc[day] || 0) + 1;
            return acc;
        }, {});
        const timeline = Object.entries(byDay)
            .sort(([a], [b]) => (a < b ? -1 : 1))
            .map(([date, count]) => ({ date, count }));
        return {
            event: { id: event.id, title: event.title, capacity: event.capacity, seatsLeft: event.seatsLeft },
            summary: {
                total, active, attended, absent, cancelled,
                attendanceRate: total - cancelled > 0 ? (attended / (total - cancelled)) * 100 : 0,
                fillRate: event.capacity > 0 ? ((event.capacity - event.seatsLeft) / event.capacity) * 100 : 0,
            },
            facultyBreakdown: Object.entries(facultyBreakdown).map(([name, value]) => ({ name, value })),
            deptBreakdown: Object.entries(deptBreakdown).map(([name, value]) => ({ name, value })),
            timeline,
        };
    }
    async getOrganizerStats(organizerId) {
        const events = await this.prisma.event.findMany({
            where: { organizerId },
            include: {
                _count: { select: { reservations: true } },
                reservations: { select: { status: true } },
            },
        });
        const totalEvents = events.length;
        let totalReservations = 0;
        let totalAttended = 0;
        let totalCancelled = 0;
        let totalCapacity = 0;
        let totalSeatsLeft = 0;
        const eventSummaries = events.map((e) => {
            const active = e.reservations.filter((r) => r.status === 'RESERVED').length;
            const attended = e.reservations.filter((r) => r.status === 'ATTENDED').length;
            const cancelled = e.reservations.filter((r) => r.status === 'CANCELLED').length;
            totalReservations += e._count.reservations;
            totalAttended += attended;
            totalCancelled += cancelled;
            totalCapacity += e.capacity;
            totalSeatsLeft += e.seatsLeft;
            return {
                id: e.id,
                title: e.title,
                date: e.date,
                status: e.status,
                capacity: e.capacity,
                seatsLeft: e.seatsLeft,
                active, attended, cancelled,
                fillRate: e.capacity > 0 ? ((e.capacity - e.seatsLeft) / e.capacity) * 100 : 0,
            };
        });
        const topEvents = [...eventSummaries]
            .sort((a, b) => b.attended + b.active - (a.attended + a.active))
            .slice(0, 5);
        return {
            summary: {
                totalEvents,
                totalReservations,
                totalAttended,
                cancellationRate: totalReservations > 0 ? (totalCancelled / totalReservations) * 100 : 0,
                avgFillRate: totalCapacity > 0 ? ((totalCapacity - totalSeatsLeft) / totalCapacity) * 100 : 0,
            },
            topEvents,
            events: eventSummaries,
        };
    }
    async getAdminStats() {
        const [totalUsers, totalEvents, totalReservations, totalAttended] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.event.count(),
            this.prisma.reservation.count(),
            this.prisma.reservation.count({ where: { status: 'ATTENDED' } }),
        ]);
        return { totalUsers, totalEvents, totalReservations, totalAttended };
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map