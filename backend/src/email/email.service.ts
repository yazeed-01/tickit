import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter | null = null;
  private readonly logger = new Logger(EmailService.name);
  private enabled = false;

  constructor(private configService: ConfigService) {
    const host = this.configService.get<string>('SMTP_HOST');
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');
    if (host && user && pass && !user.includes('your_email')) {
      this.transporter = nodemailer.createTransport({
        host,
        port: this.configService.get<number>('SMTP_PORT', 587),
        auth: { user, pass },
      });
      this.enabled = true;
    } else {
      this.logger.warn('SMTP not configured — emails will be logged only.');
    }
  }

  private async send(to: string, subject: string, html: string) {
    if (!this.enabled || !this.transporter) {
      this.logger.log(`[EMAIL skipped] to=${to} subject="${subject}"`);
      return;
    }
    try {
      await this.transporter.sendMail({
        from: this.configService.get<string>('SMTP_FROM', 'Campus Events <noreply@campus.edu>'),
        to,
        subject,
        html,
      });
    } catch (err) {
      this.logger.warn(`Email failed (${subject}): ${(err as Error).message}`);
    }
  }

  private layout(title: string, body: string) {
    return `<!doctype html><html><body style="font-family:Inter,Arial,sans-serif;background:#f5f7fb;padding:24px;color:#0f172a;">
      <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:32px;border:1px solid #e2e8f0;">
        <h1 style="margin:0 0 16px;font-size:22px;color:#4f46e5;">🎓 Campus Events</h1>
        <h2 style="font-size:18px;margin:0 0 12px;">${title}</h2>
        ${body}
        <p style="margin-top:32px;color:#64748b;font-size:12px;">Campus Event Management &amp; Ticketing System</p>
      </div></body></html>`;
  }

  async sendReservationConfirmed(to: string, eventTitle: string, eventDate: Date, qrCode: string) {
    await this.send(
      to,
      `Ticket Confirmed — ${eventTitle}`,
      this.layout(
        `Your ticket is confirmed!`,
        `<p>You're registered for <strong>${eventTitle}</strong> on
        <strong>${new Date(eventDate).toLocaleString()}</strong>.</p>
        <p>Show this QR code at the door:</p>
        <img src="${qrCode}" width="240" style="display:block;margin:16px auto;border:1px solid #e2e8f0;border-radius:8px;"/>`,
      ),
    );
  }

  async sendCancellation(to: string, eventTitle: string) {
    await this.send(
      to,
      `Reservation Cancelled — ${eventTitle}`,
      this.layout(`Reservation cancelled`, `<p>Your reservation for <strong>${eventTitle}</strong> has been cancelled.</p>`),
    );
  }

  async sendWaitlistPromotion(to: string, eventTitle: string, qrCode: string) {
    await this.send(
      to,
      `🎉 You're In! — ${eventTitle}`,
      this.layout(
        `A seat opened up for you!`,
        `<p>You've been promoted from the waitlist for <strong>${eventTitle}</strong>. Your ticket is now confirmed.</p>
        <img src="${qrCode}" width="240" style="display:block;margin:16px auto;border:1px solid #e2e8f0;border-radius:8px;"/>`,
      ),
    );
  }

  async sendEventReminder(to: string, eventTitle: string, eventDate: Date, location: string) {
    await this.send(
      to,
      `⏰ Tomorrow: ${eventTitle}`,
      this.layout(
        `Reminder — your event is tomorrow!`,
        `<p><strong>${eventTitle}</strong></p>
         <p>📅 ${new Date(eventDate).toLocaleString()}</p>
         <p>📍 ${location}</p>`,
      ),
    );
  }
}
