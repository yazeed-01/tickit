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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AdminService = class AdminService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getUsers(page = 1, limit = 20, search) {
        const where = search
            ? {
                OR: [
                    { name: { contains: search, mode: 'insensitive' } },
                    { email: { contains: search, mode: 'insensitive' } },
                    { department: { contains: search, mode: 'insensitive' } },
                ],
            }
            : {};
        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    id: true, name: true, email: true, role: true, faculty: true,
                    department: true, admissionYear: true, isBlocked: true, createdAt: true,
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.user.count({ where }),
        ]);
        return {
            data: users,
            meta: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) },
        };
    }
    async toggleBlock(userId) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return this.prisma.user.update({
            where: { id: userId },
            data: { isBlocked: !user.isBlocked },
            select: { id: true, name: true, email: true, isBlocked: true },
        });
    }
    async deleteUser(userId) {
        return this.prisma.user.delete({ where: { id: userId } });
    }
    async getAllEvents(page = 1, limit = 20, search) {
        const where = search
            ? { title: { contains: search, mode: 'insensitive' } }
            : {};
        const [events, total] = await Promise.all([
            this.prisma.event.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                include: {
                    organizer: { select: { id: true, name: true, email: true } },
                    _count: { select: { reservations: true } },
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.event.count({ where }),
        ]);
        return {
            data: events,
            meta: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) },
        };
    }
    async deleteEvent(eventId) {
        return this.prisma.event.delete({ where: { id: eventId } });
    }
    async getSystemStats() {
        const [totalUsers, studentCount, organizerCount, adminCount, blockedCount, totalEvents, openEvents, completedEvents, totalReservations, activeReservations, attendedCount,] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.user.count({ where: { role: 'STUDENT' } }),
            this.prisma.user.count({ where: { role: 'ORGANIZER' } }),
            this.prisma.user.count({ where: { role: 'ADMIN' } }),
            this.prisma.user.count({ where: { isBlocked: true } }),
            this.prisma.event.count(),
            this.prisma.event.count({ where: { status: 'OPEN' } }),
            this.prisma.event.count({ where: { status: 'COMPLETED' } }),
            this.prisma.reservation.count(),
            this.prisma.reservation.count({ where: { status: 'RESERVED' } }),
            this.prisma.reservation.count({ where: { status: 'ATTENDED' } }),
        ]);
        return {
            users: { total: totalUsers, students: studentCount, organizers: organizerCount, admins: adminCount, blocked: blockedCount },
            events: { total: totalEvents, open: openEvents, completed: completedEvents },
            reservations: { total: totalReservations, active: activeReservations, attended: attendedCount },
        };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminService);
//# sourceMappingURL=admin.service.js.map