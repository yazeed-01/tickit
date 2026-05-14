import { WaitlistService } from './waitlist.service';
export declare class WaitlistController {
    private readonly waitlistService;
    constructor(waitlistService: WaitlistService);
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
}
