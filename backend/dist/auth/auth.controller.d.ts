import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, RefreshTokenDto } from './dto/auth.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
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
    refresh(dto: RefreshTokenDto): Promise<{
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
    logout(): {
        message: string;
    };
}
