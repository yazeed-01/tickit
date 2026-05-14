import { PrismaService } from '../prisma/prisma.service';
export declare class CreateReviewDto {
    rating: number;
    comment?: string;
}
export declare class ReviewsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(eventId: string, userId: string, dto: CreateReviewDto): Promise<{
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
    }>;
    getEventReviews(eventId: string): Promise<{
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
        avgRating: number | null;
        count: number;
    }>;
    getOrganizerReviews(organizerId: string): Promise<({
        user: {
            name: string;
            id: string;
        };
        event: {
            title: string;
            id: string;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        eventId: string;
        rating: number;
        comment: string | null;
    })[]>;
}
