import { Injectable, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ReservationStatus } from '@prisma/client';
import * as QRCode from 'qrcode';
import { NotificationsService } from '../notifications/notifications.service';
import { EmailService } from '../email/email.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';

@Injectable()
export class WaitlistService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
    private email: EmailService,
    private realtime: RealtimeGateway,
  ) {}

  async join(eventId: string, userId: string) {
    const event = await this.prisma.event.findUnique({ where: { id: eventId } });
    if (!event) throw new BadRequestException('Event not found');
    if (event.seatsLeft > 0)
      throw new BadRequestException('Seats are still available — reserve a ticket instead');

    const existing = await this.prisma.waitlist.findUnique({
      where: { userId_eventId: { userId, eventId } },
    });
    if (existing) throw new ConflictException('Already on waitlist');

    const maxPos = await this.prisma.waitlist.findFirst({
      where: { eventId },
      orderBy: { position: 'desc' },
    });
    const position = (maxPos?.position ?? 0) + 1;

    const entry = await this.prisma.waitlist.create({ data: { userId, eventId, position } });
    await this.notifications.create(
      userId,
      'WAITLIST_JOINED',
      `You're #${position} on the waitlist for "${event.title}".`,
    );
    return entry;
  }

  async leave(eventId: string, userId: string) {
    return this.prisma.waitlist.delete({
      where: { userId_eventId: { userId, eventId } },
    });
  }

  async getWaitlist(eventId: string) {
    return this.prisma.waitlist.findMany({
      where: { eventId },
      orderBy: { position: 'asc' },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async getMyWaitlists(userId: string) {
    return this.prisma.waitlist.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Internal: promote the #1 waitlisted student into a reservation.
   * Called by TicketsService when a seat opens.
   */
  async promoteNext(eventId: string): Promise<void> {
    const next = await this.prisma.waitlist.findFirst({
      where: { eventId },
      orderBy: { position: 'asc' },
      include: { event: true, user: { select: { id: true, email: true } } },
    });
    if (!next) return;

    const reservation = await this.prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event || event.seatsLeft <= 0) return null;

      const created = await tx.reservation.upsert({
        where: { userId_eventId: { userId: next.userId, eventId } },
        create: { userId: next.userId, eventId, status: ReservationStatus.RESERVED },
        update: { status: ReservationStatus.RESERVED },
      });

      await tx.event.update({
        where: { id: eventId },
        data: { seatsLeft: { decrement: 1 } },
      });

      await tx.waitlist.delete({ where: { id: next.id } });

      return created;
    });

    if (!reservation) return;

    const payload = Buffer.from(
      JSON.stringify({ reservationId: reservation.id, userId: next.userId, eventId }),
    ).toString('base64');
    const qrCode = await QRCode.toDataURL(payload, { width: 300, margin: 2 });

    await this.prisma.reservation.update({
      where: { id: reservation.id },
      data: { qrCode },
    });

    await this.notifications.create(
      next.userId,
      'WAITLIST_PROMOTED',
      `🎉 A seat opened — you're confirmed for "${next.event.title}".`,
    );
    await this.email.sendWaitlistPromotion(next.user.email, next.event.title, qrCode);
    this.realtime.emitWaitlistPromoted(next.userId, {
      eventId,
      reservationId: reservation.id,
    });

    // refresh seat count for any viewers
    const fresh = await this.prisma.event.findUnique({ where: { id: eventId } });
    if (fresh) this.realtime.emitSeatUpdate(eventId, fresh.seatsLeft);
  }
}
