import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';
export declare class AnalyticsService {
    private prisma;
    constructor(prisma: PrismaService);
    getEventStats(eventId: string, userId: string, role: Role): Promise<{
        event: {
            id: string;
            title: string;
            capacity: number;
            seatsLeft: number;
        };
        summary: {
            total: number;
            active: number;
            attended: number;
            absent: number;
            cancelled: number;
            attendanceRate: number;
            fillRate: number;
        };
        facultyBreakdown: {
            name: string;
            value: number;
        }[];
        deptBreakdown: {
            name: string;
            value: number;
        }[];
        timeline: {
            date: string;
            count: number;
        }[];
    }>;
    getOrganizerStats(organizerId: string): Promise<{
        summary: {
            totalEvents: number;
            totalReservations: number;
            totalAttended: number;
            cancellationRate: number;
            avgFillRate: number;
        };
        topEvents: {
            id: string;
            title: string;
            date: Date;
            status: import(".prisma/client").$Enums.EventStatus;
            capacity: number;
            seatsLeft: number;
            active: number;
            attended: number;
            cancelled: number;
            fillRate: number;
        }[];
        events: {
            id: string;
            title: string;
            date: Date;
            status: import(".prisma/client").$Enums.EventStatus;
            capacity: number;
            seatsLeft: number;
            active: number;
            attended: number;
            cancelled: number;
            fillRate: number;
        }[];
    }>;
    getAdminStats(): Promise<{
        totalUsers: number;
        totalEvents: number;
        totalReservations: number;
        totalAttended: number;
    }>;
}
