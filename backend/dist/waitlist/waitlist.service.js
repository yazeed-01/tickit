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
exports.WaitlistService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
const QRCode = __importStar(require("qrcode"));
const notifications_service_1 = require("../notifications/notifications.service");
const email_service_1 = require("../email/email.service");
const realtime_gateway_1 = require("../realtime/realtime.gateway");
let WaitlistService = class WaitlistService {
    prisma;
    notifications;
    email;
    realtime;
    constructor(prisma, notifications, email, realtime) {
        this.prisma = prisma;
        this.notifications = notifications;
        this.email = email;
        this.realtime = realtime;
    }
    async join(eventId, userId) {
        const event = await this.prisma.event.findUnique({ where: { id: eventId } });
        if (!event)
            throw new common_1.BadRequestException('Event not found');
        if (event.seatsLeft > 0)
            throw new common_1.BadRequestException('Seats are still available — reserve a ticket instead');
        const existing = await this.prisma.waitlist.findUnique({
            where: { userId_eventId: { userId, eventId } },
        });
        if (existing)
            throw new common_1.ConflictException('Already on waitlist');
        const maxPos = await this.prisma.waitlist.findFirst({
            where: { eventId },
            orderBy: { position: 'desc' },
        });
        const position = (maxPos?.position ?? 0) + 1;
        const entry = await this.prisma.waitlist.create({ data: { userId, eventId, position } });
        await this.notifications.create(userId, 'WAITLIST_JOINED', `You're #${position} on the waitlist for "${event.title}".`);
        return entry;
    }
    async leave(eventId, userId) {
        return this.prisma.waitlist.delete({
            where: { userId_eventId: { userId, eventId } },
        });
    }
    async getWaitlist(eventId) {
        return this.prisma.waitlist.findMany({
            where: { eventId },
            orderBy: { position: 'asc' },
            include: { user: { select: { id: true, name: true, email: true } } },
        });
    }
    async getMyWaitlists(userId) {
        return this.prisma.waitlist.findMany({
            where: { userId },
            include: { event: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async promoteNext(eventId) {
        const next = await this.prisma.waitlist.findFirst({
            where: { eventId },
            orderBy: { position: 'asc' },
            include: { event: true, user: { select: { id: true, email: true } } },
        });
        if (!next)
            return;
        const reservation = await this.prisma.$transaction(async (tx) => {
            const event = await tx.event.findUnique({ where: { id: eventId } });
            if (!event || event.seatsLeft <= 0)
                return null;
            const created = await tx.reservation.upsert({
                where: { userId_eventId: { userId: next.userId, eventId } },
                create: { userId: next.userId, eventId, status: client_1.ReservationStatus.RESERVED },
                update: { status: client_1.ReservationStatus.RESERVED },
            });
            await tx.event.update({
                where: { id: eventId },
                data: { seatsLeft: { decrement: 1 } },
            });
            await tx.waitlist.delete({ where: { id: next.id } });
            return created;
        });
        if (!reservation)
            return;
        const payload = Buffer.from(JSON.stringify({ reservationId: reservation.id, userId: next.userId, eventId })).toString('base64');
        const qrCode = await QRCode.toDataURL(payload, { width: 300, margin: 2 });
        await this.prisma.reservation.update({
            where: { id: reservation.id },
            data: { qrCode },
        });
        await this.notifications.create(next.userId, 'WAITLIST_PROMOTED', `🎉 A seat opened — you're confirmed for "${next.event.title}".`);
        await this.email.sendWaitlistPromotion(next.user.email, next.event.title, qrCode);
        this.realtime.emitWaitlistPromoted(next.userId, {
            eventId,
            reservationId: reservation.id,
        });
        const fresh = await this.prisma.event.findUnique({ where: { id: eventId } });
        if (fresh)
            this.realtime.emitSeatUpdate(eventId, fresh.seatsLeft);
    }
};
exports.WaitlistService = WaitlistService;
exports.WaitlistService = WaitlistService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService,
        email_service_1.EmailService,
        realtime_gateway_1.RealtimeGateway])
], WaitlistService);
//# sourceMappingURL=waitlist.service.js.map