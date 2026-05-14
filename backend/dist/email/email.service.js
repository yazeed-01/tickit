"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nodemailer = __importStar(require("nodemailer"));
let EmailService = EmailService_1 = class EmailService {
    configService;
    transporter = null;
    logger = new common_1.Logger(EmailService_1.name);
    enabled = false;
    constructor(configService) {
        this.configService = configService;
        const host = this.configService.get('SMTP_HOST');
        const user = this.configService.get('SMTP_USER');
        const pass = this.configService.get('SMTP_PASS');
        if (host && user && pass && !user.includes('your_email')) {
            this.transporter = nodemailer.createTransport({
                host,
                port: this.configService.get('SMTP_PORT', 587),
                auth: { user, pass },
            });
            this.enabled = true;
        }
        else {
            this.logger.warn('SMTP not configured — emails will be logged only.');
        }
    }
    async send(to, subject, html) {
        if (!this.enabled || !this.transporter) {
            this.logger.log(`[EMAIL skipped] to=${to} subject="${subject}"`);
            return;
        }
        try {
            await this.transporter.sendMail({
                from: this.configService.get('SMTP_FROM', 'Campus Events <noreply@campus.edu>'),
                to,
                subject,
                html,
            });
        }
        catch (err) {
            this.logger.warn(`Email failed (${subject}): ${err.message}`);
        }
    }
    layout(title, body) {
        return `<!doctype html><html><body style="font-family:Inter,Arial,sans-serif;background:#f5f7fb;padding:24px;color:#0f172a;">
      <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:32px;border:1px solid #e2e8f0;">
        <h1 style="margin:0 0 16px;font-size:22px;color:#4f46e5;">🎓 Campus Events</h1>
        <h2 style="font-size:18px;margin:0 0 12px;">${title}</h2>
        ${body}
        <p style="margin-top:32px;color:#64748b;font-size:12px;">Campus Event Management &amp; Ticketing System</p>
      </div></body></html>`;
    }
    async sendReservationConfirmed(to, eventTitle, eventDate, qrCode) {
        await this.send(to, `Ticket Confirmed — ${eventTitle}`, this.layout(`Your ticket is confirmed!`, `<p>You're registered for <strong>${eventTitle}</strong> on
        <strong>${new Date(eventDate).toLocaleString()}</strong>.</p>
        <p>Show this QR code at the door:</p>
        <img src="${qrCode}" width="240" style="display:block;margin:16px auto;border:1px solid #e2e8f0;border-radius:8px;"/>`));
    }
    async sendCancellation(to, eventTitle) {
        await this.send(to, `Reservation Cancelled — ${eventTitle}`, this.layout(`Reservation cancelled`, `<p>Your reservation for <strong>${eventTitle}</strong> has been cancelled.</p>`));
    }
    async sendWaitlistPromotion(to, eventTitle, qrCode) {
        await this.send(to, `🎉 You're In! — ${eventTitle}`, this.layout(`A seat opened up for you!`, `<p>You've been promoted from the waitlist for <strong>${eventTitle}</strong>. Your ticket is now confirmed.</p>
        <img src="${qrCode}" width="240" style="display:block;margin:16px auto;border:1px solid #e2e8f0;border-radius:8px;"/>`));
    }
    async sendEventReminder(to, eventTitle, eventDate, location) {
        await this.send(to, `⏰ Tomorrow: ${eventTitle}`, this.layout(`Reminder — your event is tomorrow!`, `<p><strong>${eventTitle}</strong></p>
         <p>📅 ${new Date(eventDate).toLocaleString()}</p>
         <p>📍 ${location}</p>`));
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EmailService);
//# sourceMappingURL=email.service.js.map