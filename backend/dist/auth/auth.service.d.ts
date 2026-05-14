import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';
export declare class AuthService {
    private prisma;
    private jwtService;
    private configService;
    constructor(prisma: PrismaService, jwtService: JwtService, configService: ConfigService);
    register(dto: RegisterDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            name: string;
            email: string;
            faculty: string;
            department: string;
            admissionYear: number;
            role: import(".prisma/client").$Enums.Role;
            id: string;
            createdAt: Date;
        };
    }>;
    login(dto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            name: string;
            email: string;
            faculty: string;
            department: string;
            admissionYear: number;
            role: import(".prisma/client").$Enums.Role;
            id: string;
            isBlocked: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    refresh(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    getMe(userId: string): Promise<{
        name: string;
        email: string;
        faculty: string;
        department: string;
        admissionYear: number;
        role: import(".prisma/client").$Enums.Role;
        id: string;
        isBlocked: boolean;
        createdAt: Date;
    } | null>;
    private generateTokens;
}
