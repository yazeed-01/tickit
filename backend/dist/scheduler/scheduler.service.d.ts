import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { NotificationsService } from '../notifications/notifications.service';
export declare class SchedulerService {
    private prisma;
    private email;
    private notifications;
    private readonly logger;
    private sentReminders;
    constructor(prisma: PrismaService, email: EmailService, notifications: NotificationsService);
    send24hReminders(): Promise<void>;
}
