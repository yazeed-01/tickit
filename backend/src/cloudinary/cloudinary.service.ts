import { Injectable, Logger, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { Readable } from 'stream';

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  private configured = false;

  constructor(private configService: ConfigService) {
    const cloud_name = this.configService.get<string>('CLOUDINARY_CLOUD_NAME');
    const api_key = this.configService.get<string>('CLOUDINARY_API_KEY');
    const api_secret = this.configService.get<string>('CLOUDINARY_API_SECRET');
    if (cloud_name && api_key && api_secret && !cloud_name.includes('your_cloud_name')) {
      cloudinary.config({ cloud_name, api_key, api_secret, secure: true });
      this.configured = true;
    } else {
      this.logger.warn('Cloudinary not configured — image uploads will be stored as data URLs.');
    }
  }

  async uploadImage(buffer: Buffer, folder = 'campus-events'): Promise<string> {
    if (!this.configured) {
      return `data:image/png;base64,${buffer.toString('base64')}`;
    }
    return new Promise<string>((resolve, reject) => {
      const upload = cloudinary.uploader.upload_stream(
        { folder, resource_type: 'image' },
        (err, result?: UploadApiResponse) => {
          if (err || !result) return reject(new InternalServerErrorException('Upload failed'));
          resolve(result.secure_url);
        },
      );
      Readable.from(buffer).pipe(upload);
    });
  }
}
