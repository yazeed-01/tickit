"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewsService = exports.CreateReviewDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class CreateReviewDto {
    rating;
    comment;
}
exports.CreateReviewDto = CreateReviewDto;
__decorate([
    (0, swagger_1.ApiProperty)({ minimum: 1, maximum: 5 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(5),
    __metadata("design:type", Number)
], CreateReviewDto.prototype, "rating", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateReviewDto.prototype, "comment", void 0);
let ReviewsService = class ReviewsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(eventId, userId, dto) {
        const event = await this.prisma.event.findUnique({ where: { id: eventId } });
        if (!event)
            throw new common_1.BadRequestException('Event not found');
        if (!['COMPLETED', 'EXPIRED'].includes(event.status)) {
            throw new common_1.ForbiddenException('Can only review past events');
        }
        const reservation = await this.prisma.reservation.findFirst({
            where: { eventId, userId, status: 'ATTENDED' },
        });
        if (!reservation)
            throw new common_1.ForbiddenException('You can only review events you attended');
        const existing = await this.prisma.review.findUnique({
            where: { userId_eventId: { userId, eventId } },
        });
        if (existing)
            throw new common_1.ConflictException('Already reviewed');
        return this.prisma.review.create({
            data: { userId, eventId, ...dto },
            include: { user: { select: { id: true, name: true } } },
        });
    }
    async getEventReviews(eventId) {
        const reviews = await this.prisma.review.findMany({
            where: { eventId },
            include: { user: { select: { id: true, name: true } } },
            orderBy: { createdAt: 'desc' },
        });
        const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;
        return { reviews, avgRating: avg, count: reviews.length };
    }
    async getOrganizerReviews(organizerId) {
        return this.prisma.review.findMany({
            where: { event: { organizerId } },
            include: {
                user: { select: { id: true, name: true } },
                event: { select: { id: true, title: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map