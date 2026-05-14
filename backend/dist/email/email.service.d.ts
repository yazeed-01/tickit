import { ConfigService } from '@nestjs/config';
export declare class EmailService {
    private configService;
    private transporter;
    private readonly logger;
    private enabled;
    constructor(configService: ConfigService);
    private send;
    private layout;
    sendReservationConfirmed(to: string, eventTitle: string, eventDate: Date, qrCode: string): Promise<void>;
    sendCancellation(to: string, eventTitle: string): Promise<void>;
    sendWaitlistPromotion(to: string, eventTitle: string, qrCode: string): Promise<void>;
    sendEventReminder(to: string, eventTitle: string, eventDate: Date, location: string): Promise<void>;
}
