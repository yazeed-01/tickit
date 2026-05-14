import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { EmailService } from '../email/email.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';
export declare class WaitlistService {
    private prisma;
    private notifications;
    private email;
    private realtime;
    constructor(prisma: PrismaService, notifications: NotificationsService, email: EmailService, realtime: RealtimeGateway);
    join(eventId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        eventId: string;
        position: number;
    }>;
    leave(eventId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        eventId: string;
        position: number;
    }>;
    getWaitlist(eventId: string): Promise<({
        user: {
            name: string;
            email: string;
            id: string;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        eventId: string;
        position: number;
    })[]>;
    getMyWaitlists(userId: string): Promise<({
        event: {
            type: import(".prisma/client").$Enums.EventType;
            description: string;
            title: string;
            department: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            date: Date;
            location: string;
            lat: number | null;
            lng: number | null;
            capacity: number;
            category: import(".prisma/client").$Enums.Category;
            seatsLeft: number;
            status: import(".prisma/client").$Enums.EventStatus;
            imageUrl: string | null;
            organizerId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        eventId: string;
        position: number;
    })[]>;
    promoteNext(eventId: string): Promise<void>;
}
