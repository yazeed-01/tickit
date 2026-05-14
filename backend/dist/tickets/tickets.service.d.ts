import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { Role } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { EmailService } from '../email/email.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { WaitlistService } from '../waitlist/waitlist.service';
export declare class TicketsService {
    private prisma;
    private redis;
    private notifications;
    private email;
    private realtime;
    private waitlist;
    constructor(prisma: PrismaService, redis: RedisService, notifications: NotificationsService, email: EmailService, realtime: RealtimeGateway, waitlist: WaitlistService);
    reserve(eventId: string, userId: string): Promise<{
        user: {
            name: string;
            email: string;
        };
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
        updatedAt: Date;
        userId: string;
        status: import(".prisma/client").$Enums.ReservationStatus;
        eventId: string;
        qrCode: string | null;
    }>;
    cancel(reservationId: string, userId: string): Promise<{
        message: string;
    }>;
    getMyTickets(userId: string): Promise<({
        event: {
            organizer: {
                name: string;
            };
        } & {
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
        updatedAt: Date;
        userId: string;
        status: import(".prisma/client").$Enums.ReservationStatus;
        eventId: string;
        qrCode: string | null;
    })[]>;
    getOne(id: string, userId: string, role: Role): Promise<{
        user: {
            name: string;
            email: string;
            id: string;
        };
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
        updatedAt: Date;
        userId: string;
        status: import(".prisma/client").$Enums.ReservationStatus;
        eventId: string;
        qrCode: string | null;
    }>;
    scanQr(qrData: string, organizerId: string, role: Role): Promise<{
        message: string;
        student: {
            name: string;
            email: string;
            faculty: string;
            department: string;
            id: string;
        };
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
        alreadyAttended: boolean;
    } | {
        message: string;
        student: {
            name: string;
            email: string;
            faculty: string;
            department: string;
            id: string;
        };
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
        alreadyAttended?: undefined;
    }>;
    markAbsent(reservationId: string, organizerId: string, role: Role): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import(".prisma/client").$Enums.ReservationStatus;
        eventId: string;
        qrCode: string | null;
    }>;
}
