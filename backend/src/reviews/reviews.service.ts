import { Injectable, ForbiddenException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IsInt, IsString, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReviewDto {
  @ApiProperty({ minimum: 1, maximum: 5 }) @IsInt() @Min(1) @Max(5) rating: number;
  @ApiPropertyOptional() @IsString() @IsOptional() comment?: string;
}

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(eventId: string, userId: string, dto: CreateReviewDto) {
    const event = await this.prisma.event.findUnique({ where: { id: eventId } });
    if (!event) throw new BadRequestException('Event not found');
    if (!['COMPLETED', 'EXPIRED'].includes(event.status)) {
      throw new ForbiddenException('Can only review past events');
    }
    const reservation = await this.prisma.reservation.findFirst({
      where: { eventId, userId, status: 'ATTENDED' },
    });
    if (!reservation) throw new ForbiddenException('You can only review events you attended');

    const existing = await this.prisma.review.findUnique({
      where: { userId_eventId: { userId, eventId } },
    });
    if (existing) throw new ConflictException('Already reviewed');

    return this.prisma.review.create({
      data: { userId, eventId, ...dto },
      include: { user: { select: { id: true, name: true } } },
    });
  }

  async getEventReviews(eventId: string) {
    const reviews = await this.prisma.review.findMany({
      where: { eventId },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;
    return { reviews, avgRating: avg, count: reviews.length };
  }

  async getOrganizerReviews(organizerId: string) {
    return this.prisma.review.findMany({
      where: { event: { organizerId } },
      include: {
        user: { select: { id: true, name: true } },
        event: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
