import { AdminService } from './admin.service';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getUsers(page?: number, limit?: number, search?: string): Promise<{
        data: {
            name: string;
            email: string;
            faculty: string;
            department: string;
            admissionYear: number;
            role: import(".prisma/client").$Enums.Role;
            id: string;
            isBlocked: boolean;
            createdAt: Date;
        }[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    toggleBlock(id: string): Promise<{
        name: string;
        email: string;
        id: string;
        isBlocked: boolean;
    }>;
    deleteUser(id: string): Promise<{
        name: string;
        email: string;
        password: string;
        faculty: string;
        department: string;
        admissionYear: number;
        role: import(".prisma/client").$Enums.Role;
        id: string;
        isBlocked: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getAllEvents(page?: number, limit?: number, search?: string): Promise<{
        data: ({
            _count: {
                reservations: number;
            };
            organizer: {
                name: string;
                email: string;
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
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    deleteEvent(id: string): Promise<{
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
    getStats(): Promise<{
        users: {
            total: number;
            students: number;
            organizers: number;
            admins: number;
            blocked: number;
        };
        events: {
            total: number;
            open: number;
            completed: number;
        };
        reservations: {
            total: number;
            active: number;
            attended: number;
        };
    }>;
}
