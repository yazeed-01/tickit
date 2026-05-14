import { ReviewsService, CreateReviewDto } from './reviews.service';
export declare class ReviewsController {
    private readonly reviewsService;
    constructor(reviewsService: ReviewsService);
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
    getOrganizerReviews(userId: string): Promise<({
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
