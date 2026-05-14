import { PrismaService } from '../prisma/prisma.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';
export type NotificationType = 'RESERVATION_CONFIRMED' | 'RESERVATION_CANCELLED' | 'WAITLIST_PROMOTED' | 'WAITLIST_JOINED' | 'EVENT_UPDATED' | 'EVENT_REMINDER' | 'ATTENDANCE_MARKED';
export declare class NotificationsService {
    private prisma;
    private realtime;
    constructor(prisma: PrismaService, realtime: RealtimeGateway);
    create(userId: string, type: NotificationType, message: string): Promise<{
        type: string;
        id: string;
        createdAt: Date;
        message: string;
        isRead: boolean;
        userId: string;
    }>;
    getMyNotifications(userId: string): Promise<{
        type: string;
        id: string;
        createdAt: Date;
        message: string;
        isRead: boolean;
        userId: string;
    }[]>;
    markAllRead(userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    markOneRead(id: string, userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getUnreadCount(userId: string): Promise<number>;
}
