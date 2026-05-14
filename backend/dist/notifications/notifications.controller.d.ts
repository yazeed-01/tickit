import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    getMyNotifications(userId: string): Promise<{
        type: string;
        id: string;
        createdAt: Date;
        message: string;
        isRead: boolean;
        userId: string;
    }[]>;
    getUnreadCount(userId: string): Promise<number>;
    markAllRead(userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    markOneRead(id: string, userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
}
