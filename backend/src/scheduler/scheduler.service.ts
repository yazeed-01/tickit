import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { NotificationsService } from '../notifications/notifications.service';
import { EventStatus, ReservationStatus } from '@prisma/client';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);
  private sentReminders = new Set<string>();

  constructor(
    private prisma: PrismaService,
    private email: EmailService,
    private notifications: NotificationsService,
  ) {}

  // Runs every hour — find events 23-25h away and send reminders once.
  @Cron(CronExpression.EVERY_HOUR)
  async send24hReminders() {
    const now = new Date();
    const in23h = new Date(now.getTime() + 23 * 60 * 60 * 1000);
    const in25h = new Date(now.getTime() + 25 * 60 * 60 * 1000);

    const events = await this.prisma.event.findMany({
      where: {
        date: { gte: in23h, lte: in25h },
        status: { in: [EventStatus.OPEN, EventStatus.CLOSED] },
      },
      include: {
        reservations: {
          where: { status: ReservationStatus.RESERVED },
          include: { user: { select: { id: true, email: true } } },
        },
      },
    });

    let count = 0;
    for (const event of events) {
      if (this.sentReminders.has(event.id)) continue;
      for (const r of event.reservations) {
        await this.email.sendEventReminder(r.user.email, event.title, event.date, event.location);
        await this.notifications.create(
          r.userId,
          'EVENT_REMINDER',
          `⏰ Reminder: "${event.title}" starts in 24 hours.`,
        );
        count++;
      }
      this.sentReminders.add(event.id);
    }
    if (count > 0) this.logger.log(`Sent ${count} 24h reminders`);
  }
}
