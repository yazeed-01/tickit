import { ConfigService } from '@nestjs/config';
export declare class CloudinaryService {
    private configService;
    private readonly logger;
    private configured;
    constructor(configService: ConfigService);
    uploadImage(buffer: Buffer, folder?: string): Promise<string>;
}
