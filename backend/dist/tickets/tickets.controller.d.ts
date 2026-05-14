import { Role } from '@prisma/client';
import { TicketsService } from './tickets.service';
declare class ScanQrDto {
    qrData: string;
}
export declare class TicketsController {
    private readonly ticketsService;
    constructor(ticketsService: TicketsService);
    reserve(eventId: string, userId: string): Promise<{
        user: {
            name: string;
            email: string;
        };
        event: {
            id: string;
            status: import(".prisma/client").$Enums.EventStatus;
            createdAt: Date;
            updatedAt: Date;
            department: string;
            title: string;
            description: string;
            organizerId: string;
            date: Date;
            location: string;
            lat: number | null;
            lng: number | null;
            capacity: number;
            seatsLeft: number;
            category: import(".prisma/client").$Enums.Category;
            type: import(".prisma/client").$Enums.EventType;
            imageUrl: string | null;
        };
    } & {
        id: string;
        userId: string;
        eventId: string;
        status: import(".prisma/client").$Enums.ReservationStatus;
        qrCode: string | null;
        createdAt: Date;
        updatedAt: Date;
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
            id: string;
            status: import(".prisma/client").$Enums.EventStatus;
            createdAt: Date;
            updatedAt: Date;
            department: string;
            title: string;
            description: string;
            organizerId: string;
            date: Date;
            location: string;
            lat: number | null;
            lng: number | null;
            capacity: number;
            seatsLeft: number;
            category: import(".prisma/client").$Enums.Category;
            type: import(".prisma/client").$Enums.EventType;
            imageUrl: string | null;
        };
    } & {
        id: string;
        userId: string;
        eventId: string;
        status: import(".prisma/client").$Enums.ReservationStatus;
        qrCode: string | null;
        createdAt: Date;
        updatedAt: Date;
    })[]>;
    getOne(id: string, userId: string, role: Role): Promise<{
        user: {
            id: string;
            name: string;
            email: string;
        };
        event: {
            id: string;
            status: import(".prisma/client").$Enums.EventStatus;
            createdAt: Date;
            updatedAt: Date;
            department: string;
            title: string;
            description: string;
            organizerId: string;
            date: Date;
            location: string;
            lat: number | null;
            lng: number | null;
            capacity: number;
            seatsLeft: number;
            category: import(".prisma/client").$Enums.Category;
            type: import(".prisma/client").$Enums.EventType;
            imageUrl: string | null;
        };
    } & {
        id: string;
        userId: string;
        eventId: string;
        status: import(".prisma/client").$Enums.ReservationStatus;
        qrCode: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    scan(dto: ScanQrDto, userId: string, role: Role): Promise<{
        message: string;
        student: {
            id: string;
            name: string;
            email: string;
            faculty: string;
            department: string;
        };
        event: {
            id: string;
            status: import(".prisma/client").$Enums.EventStatus;
            createdAt: Date;
            updatedAt: Date;
            department: string;
            title: string;
            description: string;
            organizerId: string;
            date: Date;
            location: string;
            lat: number | null;
            lng: number | null;
            capacity: number;
            seatsLeft: number;
            category: import(".prisma/client").$Enums.Category;
            type: import(".prisma/client").$Enums.EventType;
            imageUrl: string | null;
        };
        alreadyAttended: boolean;
    } | {
        message: string;
        student: {
            id: string;
            name: string;
            email: string;
            faculty: string;
            department: string;
        };
        event: {
            id: string;
            status: import(".prisma/client").$Enums.EventStatus;
            createdAt: Date;
            updatedAt: Date;
            department: string;
            title: string;
            description: string;
            organizerId: string;
            date: Date;
            location: string;
            lat: number | null;
            lng: number | null;
            capacity: number;
            seatsLeft: number;
            category: import(".prisma/client").$Enums.Category;
            type: import(".prisma/client").$Enums.EventType;
            imageUrl: string | null;
        };
        alreadyAttended?: undefined;
    }>;
    markAbsent(reservationId: string, userId: string, role: Role): Promise<{
        id: string;
        userId: string;
        eventId: string;
        status: import(".prisma/client").$Enums.ReservationStatus;
        qrCode: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
export {};
