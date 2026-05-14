import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto, UpdateEventDto, EventFilterDto } from './dto/event.dto';
import { Role } from '@prisma/client';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { NotificationsService } from '../notifications/notifications.service';
export declare class EventsService {
    private prisma;
    private realtime;
    private notifications;
    private factoryResolver;
    constructor(prisma: PrismaService, realtime: RealtimeGateway, notifications: NotificationsService);
    create(dto: CreateEventDto, organizerId: string): Promise<{
        organizer: {
            name: string;
            department: string;
            id: string;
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
    }>;
    findAll(filters: EventFilterDto): Promise<{
        data: {
            avgRating: number | null;
            reviews: undefined;
            _count: {
                reservations: number;
                reviews: number;
            };
            organizer: {
                name: string;
                id: string;
            };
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
        }[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findMine(userId: string, role: Role): Promise<({
        _count: {
            reservations: number;
            waitlists: number;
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
    })[]>;
    findOne(id: string): Promise<{
        avgRating: number | null;
        reviews: ({
            user: {
                name: string;
                id: string;
            };
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            eventId: string;
            rating: number;
            comment: string | null;
        })[];
        _count: {
            reservations: number;
            waitlists: number;
        };
        organizer: {
            name: string;
            email: string;
            department: string;
            id: string;
        };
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
    }>;
    assertCanEdit(id: string, userId: string, role: Role): Promise<{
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
    }>;
    update(id: string, dto: UpdateEventDto, userId: string, role: Role): Promise<{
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
    }>;
    remove(id: string, userId: string, role: Role): Promise<{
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
    }>;
    closeRegistration(id: string, userId: string, role: Role): Promise<{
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
    }>;
    markCompleted(id: string, userId: string, role: Role): Promise<{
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
    }>;
    getAttendees(id: string, userId: string, role: Role): Promise<({
        user: {
            name: string;
            email: string;
            faculty: string;
            department: string;
            id: string;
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
    updateImage(id: string, imageUrl: string): Promise<{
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
    }>;
    expireEvents(): Promise<void>;
}
