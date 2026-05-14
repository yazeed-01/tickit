import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { EventStatus, ReservationStatus, Role } from '@prisma/client';
import * as QRCode from 'qrcode';
import { NotificationsService } from '../notifications/notifications.service';
import { EmailService } from '../email/email.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { WaitlistService } from '../waitlist/waitlist.service';

@Injectable()
export class TicketsService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private notifications: NotificationsService,
    private email: EmailService,
    private realtime: RealtimeGateway,
    private waitlist: WaitlistService,
  ) {}

  async reserve(eventId: string, userId: string) {
    const existing = await this.prisma.reservation.findUnique({
      where: { userId_eventId: { userId, eventId } },
    });
    if (existing && existing.status === ReservationStatus.RESERVED) {
      throw new ConflictException('You already have a reservation for this event');
    }

    const lockKey = `lock:event:${eventId}`;
    const lockAcquired = await this.redis.acquireLock(lockKey, 5);
    if (!lockAcquired) {
      throw new ConflictException('Reservation in progress, please try again');
    }

    try {
      const reservation = await this.prisma.$transaction(async (tx) => {
        const events = await tx.$queryRaw<{ id: string; seatsLeft: number; status: string }[]>`
          SELECT id, "seatsLeft", status FROM "Event"
          WHERE id = ${eventId}
          FOR UPDATE
        `;
        const event = events[0];
        if (!event) throw new NotFoundException('Event not found');
        if (event.status !== EventStatus.OPEN) {
          throw new BadRequestException('Event is not open for registration');
        }
        if (event.seatsLeft <= 0) {
          throw new BadRequestException('No seats available');
        }

        await tx.event.update({
          where: { id: eventId },
          data: { seatsLeft: { decrement: 1 } },
        });

        return tx.reservation.upsert({
          where: { userId_eventId: { userId, eventId } },
          create: { userId, eventId, status: ReservationStatus.RESERVED },
          update: { status: ReservationStatus.RESERVED },
        });
      });

      const qrPayload = Buffer.from(
        JSON.stringify({ reservationId: reservation.id, userId, eventId }),
      ).toString('base64');
      const qrCodeDataUrl = await QRCode.toDataURL(qrPayload, { width: 300, margin: 2 });

      const updated = await this.prisma.reservation.update({
        where: { id: reservation.id },
        data: { qrCode: qrCodeDataUrl },
        include: { event: true, user: { select: { email: true, name: true } } },
      });

      // realtime + notifications + email
      this.realtime.emitSeatUpdate(eventId, updated.event.seatsLeft);
      await this.notifications.create(
        userId,
        'RESERVATION_CONFIRMED',
        `Your ticket for "${updated.event.title}" is confirmed.`,
      );
      await this.email.sendReservationConfirmed(
        updated.user.email,
        updated.event.title,
        updated.event.date,
        qrCodeDataUrl,
      );

      return updated;
    } finally {
      await this.redis.releaseLock(lockKey);
    }
  }

  async cancel(reservationId: string, userId: string) {
    const reservation = await this.prisma.reservation.findFirst({
      where: { id: reservationId, userId },
      include: { event: true, user: { select: { email: true } } },
    });

    if (!reservation) throw new NotFoundException('Reservation not found');
    if (reservation.status !== ReservationStatus.RESERVED) {
      throw new BadRequestException('Only active reservations can be cancelled');
    }
    if (new Date() >= reservation.event.date) {
      throw new BadRequestException('Cannot cancel after event has started');
    }

    await this.prisma.$transaction([
      this.prisma.reservation.update({
        where: { id: reservationId },
        data: { status: ReservationStatus.CANCELLED },
      }),
      this.prisma.event.update({
        where: { id: reservation.eventId },
        data: { seatsLeft: { increment: 1 } },
      }),
    ]);

    const fresh = await this.prisma.event.findUnique({
      where: { id: reservation.eventId },
    });
    if (fresh) this.realtime.emitSeatUpdate(reservation.eventId, fresh.seatsLeft);

    await this.notifications.create(
      userId,
      'RESERVATION_CANCELLED',
      `Your reservation for "${reservation.event.title}" was cancelled.`,
    );
    await this.email.sendCancellation(reservation.user.email, reservation.event.title);

    // promote next waitlisted user (handles its own realtime + email)
    await this.waitlist.promoteNext(reservation.eventId);

    return { message: 'Reservation cancelled successfully' };
  }

  async getMyTickets(userId: string) {
    return this.prisma.reservation.findMany({
      where: { userId },
      include: { event: { include: { organizer: { select: { name: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOne(id: string, userId: string, role: Role) {
    const r = await this.prisma.reservation.findUnique({
      where: { id },
      include: { event: true, user: { select: { id: true, name: true, email: true } } },
    });
    if (!r) throw new NotFoundException('Reservation not found');
    if (role !== Role.ADMIN && r.userId !== userId && r.event.organizerId !== userId) {
      throw new ForbiddenException();
    }
    return r;
  }

  async scanQr(qrData: string, organizerId: string, role: Role) {
    let payload: { reservationId: string; userId: string; eventId: string };
    try {
      payload = JSON.parse(Buffer.from(qrData, 'base64').toString('utf-8'));
    } catch {
      throw new BadRequestException('Invalid QR code');
    }

    const reservation = await this.prisma.reservation.findFirst({
      where: {
        id: payload.reservationId,
        eventId: payload.eventId,
        userId: payload.userId,
      },
      include: {
        event: true,
        user: { select: { id: true, name: true, email: true, faculty: true, department: true } },
      },
    });

    if (!reservation) throw new NotFoundException('Reservation not found');
    if (role !== Role.ADMIN && reservation.event.organizerId !== organizerId) {
      throw new ForbiddenException('Not your event');
    }
    if (reservation.status === ReservationStatus.ATTENDED) {
      return {
        message: 'Already marked as attended',
        student: reservation.user,
        event: reservation.event,
        alreadyAttended: true,
      };
    }
    if (reservation.status === ReservationStatus.CANCELLED) {
      throw new BadRequestException('Reservation was cancelled');
    }

    await this.prisma.reservation.update({
      where: { id: reservation.id },
      data: { status: ReservationStatus.ATTENDED },
    });

    await this.notifications.create(
      reservation.userId,
      'ATTENDANCE_MARKED',
      `Attendance confirmed for "${reservation.event.title}".`,
    );

    return {
      message: 'Attendance marked',
      student: reservation.user,
      event: reservation.event,
    };
  }

  async markAbsent(reservationId: string, organizerId: string, role: Role) {
    const r = await this.prisma.reservation.findUnique({
      where: { id: reservationId },
      include: { event: true },
    });
    if (!r) throw new NotFoundException('Reservation not found');
    if (role !== Role.ADMIN && r.event.organizerId !== organizerId) {
      throw new ForbiddenException();
    }
    return this.prisma.reservation.update({
      where: { id: reservationId },
      data: { status: ReservationStatus.ABSENT },
    });
  }
}
