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
var CloudinaryService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CloudinaryService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const cloudinary_1 = require("cloudinary");
const stream_1 = require("stream");
let CloudinaryService = CloudinaryService_1 = class CloudinaryService {
    configService;
    logger = new common_1.Logger(CloudinaryService_1.name);
    configured = false;
    constructor(configService) {
        this.configService = configService;
        const cloud_name = this.configService.get('CLOUDINARY_CLOUD_NAME');
        const api_key = this.configService.get('CLOUDINARY_API_KEY');
        const api_secret = this.configService.get('CLOUDINARY_API_SECRET');
        if (cloud_name && api_key && api_secret && !cloud_name.includes('your_cloud_name')) {
            cloudinary_1.v2.config({ cloud_name, api_key, api_secret, secure: true });
            this.configured = true;
        }
        else {
            this.logger.warn('Cloudinary not configured — image uploads will be stored as data URLs.');
        }
    }
    async uploadImage(buffer, folder = 'campus-events') {
        if (!this.configured) {
            return `data:image/png;base64,${buffer.toString('base64')}`;
        }
        return new Promise((resolve, reject) => {
            const upload = cloudinary_1.v2.uploader.upload_stream({ folder, resource_type: 'image' }, (err, result) => {
                if (err || !result)
                    return reject(new common_1.InternalServerErrorException('Upload failed'));
                resolve(result.secure_url);
            });
            stream_1.Readable.from(buffer).pipe(upload);
        });
    }
};
exports.CloudinaryService = CloudinaryService;
exports.CloudinaryService = CloudinaryService = CloudinaryService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], CloudinaryService);
//# sourceMappingURL=cloudinary.service.js.map