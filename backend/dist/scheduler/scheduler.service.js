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
var SchedulerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchedulerService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const prisma_service_1 = require("../prisma/prisma.service");
const email_service_1 = require("../email/email.service");
const notifications_service_1 = require("../notifications/notifications.service");
const client_1 = require("@prisma/client");
let SchedulerService = SchedulerService_1 = class SchedulerService {
    prisma;
    email;
    notifications;
    logger = new common_1.Logger(SchedulerService_1.name);
    sentReminders = new Set();
    constructor(prisma, email, notifications) {
        this.prisma = prisma;
        this.email = email;
        this.notifications = notifications;
    }
    async send24hReminders() {
        const now = new Date();
        const in23h = new Date(now.getTime() + 23 * 60 * 60 * 1000);
        const in25h = new Date(now.getTime() + 25 * 60 * 60 * 1000);
        const events = await this.prisma.event.findMany({
            where: {
                date: { gte: in23h, lte: in25h },
                status: { in: [client_1.EventStatus.OPEN, client_1.EventStatus.CLOSED] },
            },
            include: {
                reservations: {
                    where: { status: client_1.ReservationStatus.RESERVED },
                    include: { user: { select: { id: true, email: true } } },
                },
            },
        });
        let count = 0;
        for (const event of events) {
            if (this.sentReminders.has(event.id))
                continue;
            for (const r of event.reservations) {
                await this.email.sendEventReminder(r.user.email, event.title, event.date, event.location);
                await this.notifications.create(r.userId, 'EVENT_REMINDER', `⏰ Reminder: "${event.title}" starts in 24 hours.`);
                count++;
            }
            this.sentReminders.add(event.id);
        }
        if (count > 0)
            this.logger.log(`Sent ${count} 24h reminders`);
    }
};
exports.SchedulerService = SchedulerService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SchedulerService.prototype, "send24hReminders", null);
exports.SchedulerService = SchedulerService = SchedulerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        email_service_1.EmailService,
        notifications_service_1.NotificationsService])
], SchedulerService);
//# sourceMappingURL=scheduler.service.js.map