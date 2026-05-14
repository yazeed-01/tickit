"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const redis_service_1 = require("../redis/redis.service");
const client_1 = require("@prisma/client");
const QRCode = __importStar(require("qrcode"));
const notifications_service_1 = require("../notifications/notifications.service");
const email_service_1 = require("../email/email.service");
const realtime_gateway_1 = require("../realtime/realtime.gateway");
const waitlist_service_1 = require("../waitlist/waitlist.service");
let TicketsService = class TicketsService {
    prisma;
    redis;
    notifications;
    email;
    realtime;
    waitlist;
    constructor(prisma, redis, notifications, email, realtime, waitlist) {
        this.prisma = prisma;
        this.redis = redis;
        this.notifications = notifications;
        this.email = email;
        this.realtime = realtime;
        this.waitlist = waitlist;
    }
    async reserve(eventId, userId) {
        const existing = await this.prisma.reservation.findUnique({
            where: { userId_eventId: { userId, eventId } },
        });
        if (existing && existing.status === client_1.ReservationStatus.RESERVED) {
            throw new common_1.ConflictException('You already have a reservation for this event');
        }
        const lockKey = `lock:event:${eventId}`;
        const lockAcquired = await this.redis.acquireLock(lockKey, 5);
        if (!lockAcquired) {
            throw new common_1.ConflictException('Reservation in progress, please try again');
        }
        try {
            const reservation = await this.prisma.$transaction(async (tx) => {
                const events = await tx.$queryRaw `
          SELECT id, "seatsLeft", status FROM "Event"
          WHERE id = ${eventId}
          FOR UPDATE
        `;
                const event = events[0];
                if (!event)
                    throw new common_1.NotFoundException('Event not found');
                if (event.status !== client_1.EventStatus.OPEN) {
                    throw new common_1.BadRequestException('Event is not open for registration');
                }
                if (event.seatsLeft <= 0) {
                    throw new common_1.BadRequestException('No seats available');
                }
                await tx.event.update({
                    where: { id: eventId },
                    data: { seatsLeft: { decrement: 1 } },
                });
                return tx.reservation.upsert({
                    where: { userId_eventId: { userId, eventId } },
                    create: { userId, eventId, status: client_1.ReservationStatus.RESERVED },
                    update: { status: client_1.ReservationStatus.RESERVED },
                });
            });
            const qrPayload = Buffer.from(JSON.stringify({ reservationId: reservation.id, userId, eventId })).toString('base64');
            const qrCodeDataUrl = await QRCode.toDataURL(qrPayload, { width: 300, margin: 2 });
            const updated = await this.prisma.reservation.update({
                where: { id: reservation.id },
                data: { qrCode: qrCodeDataUrl },
                include: { event: true, user: { select: { email: true, name: true } } },
            });
            this.realtime.emitSeatUpdate(eventId, updated.event.seatsLeft);
            await this.notifications.create(userId, 'RESERVATION_CONFIRMED', `Your ticket for "${updated.event.title}" is confirmed.`);
            await this.email.sendReservationConfirmed(updated.user.email, updated.event.title, updated.event.date, qrCodeDataUrl);
            return updated;
        }
        finally {
            await this.redis.releaseLock(lockKey);
        }
    }
    async cancel(reservationId, userId) {
        const reservation = await this.prisma.reservation.findFirst({
            where: { id: reservationId, userId },
            include: { event: true, user: { select: { email: true } } },
        });
        if (!reservation)
            throw new common_1.NotFoundException('Reservation not found');
        if (reservation.status !== client_1.ReservationStatus.RESERVED) {
            throw new common_1.BadRequestException('Only active reservations can be cancelled');
        }
        if (new Date() >= reservation.event.date) {
            throw new common_1.BadRequestException('Cannot cancel after event has started');
        }
        await this.prisma.$transaction([
            this.prisma.reservation.update({
                where: { id: reservationId },
                data: { status: client_1.ReservationStatus.CANCELLED },
            }),
            this.prisma.event.update({
                where: { id: reservation.eventId },
                data: { seatsLeft: { increment: 1 } },
            }),
        ]);
        const fresh = await this.prisma.event.findUnique({
            where: { id: reservation.eventId },
        });
        if (fresh)
            this.realtime.emitSeatUpdate(reservation.eventId, fresh.seatsLeft);
        await this.notifications.create(userId, 'RESERVATION_CANCELLED', `Your reservation for "${reservation.event.title}" was cancelled.`);
        await this.email.sendCancellation(reservation.user.email, reservation.event.title);
        await this.waitlist.promoteNext(reservation.eventId);
        return { message: 'Reservation cancelled successfully' };
    }
    async getMyTickets(userId) {
        return this.prisma.reservation.findMany({
            where: { userId },
            include: { event: { include: { organizer: { select: { name: true } } } } },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getOne(id, userId, role) {
        const r = await this.prisma.reservation.findUnique({
            where: { id },
            include: { event: true, user: { select: { id: true, name: true, email: true } } },
        });
        if (!r)
            throw new common_1.NotFoundException('Reservation not found');
        if (role !== client_1.Role.ADMIN && r.userId !== userId && r.event.organizerId !== userId) {
            throw new common_1.ForbiddenException();
        }
        return r;
    }
    async scanQr(qrData, organizerId, role) {
        let payload;
        try {
            payload = JSON.parse(Buffer.from(qrData, 'base64').toString('utf-8'));
        }
        catch {
            throw new common_1.BadRequestException('Invalid QR code');
        }
        const reservation = await this.prisma.reservation.findFirst({
            where: {
                id: payload.reservationId,
                eventId: payload.eventId,
                userId: payload.userId,
            },
            include: {
                event: true,
                user: { select: { id: true, name: true, email: true, faculty: true, department: true } },
            },
        });
        if (!reservation)
            throw new common_1.NotFoundException('Reservation not found');
        if (role !== client_1.Role.ADMIN && reservation.event.organizerId !== organizerId) {
            throw new common_1.ForbiddenException('Not your event');
        }
        if (reservation.status === client_1.ReservationStatus.ATTENDED) {
            return {
                message: 'Already marked as attended',
                student: reservation.user,
                event: reservation.event,
                alreadyAttended: true,
            };
        }
        if (reservation.status === client_1.ReservationStatus.CANCELLED) {
            throw new common_1.BadRequestException('Reservation was cancelled');
        }
        await this.prisma.reservation.update({
            where: { id: reservation.id },
            data: { status: client_1.ReservationStatus.ATTENDED },
        });
        await this.notifications.create(reservation.userId, 'ATTENDANCE_MARKED', `Attendance confirmed for "${reservation.event.title}".`);
        return {
            message: 'Attendance marked',
            student: reservation.user,
            event: reservation.event,
        };
    }
    async markAbsent(reservationId, organizerId, role) {
        const r = await this.prisma.reservation.findUnique({
            where: { id: reservationId },
            include: { event: true },
        });
        if (!r)
            throw new common_1.NotFoundException('Reservation not found');
        if (role !== client_1.Role.ADMIN && r.event.organizerId !== organizerId) {
            throw new common_1.ForbiddenException();
        }
        return this.prisma.reservation.update({
            where: { id: reservationId },
            data: { status: client_1.ReservationStatus.ABSENT },
        });
    }
};
exports.TicketsService = TicketsService;
exports.TicketsService = TicketsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService,
        notifications_service_1.NotificationsService,
        email_service_1.EmailService,
        realtime_gateway_1.RealtimeGateway,
        waitlist_service_1.WaitlistService])
], TicketsService);
//# sourceMappingURL=tickets.service.js.map