import { PrismaService } from '../prisma/prisma.service';
export declare class UpdateProfileDto {
    name?: string;
    faculty?: string;
    department?: string;
    admissionYear?: number;
}
export declare class ChangePasswordDto {
    currentPassword: string;
    newPassword: string;
}
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    updateProfile(userId: string, dto: UpdateProfileDto): Promise<{
        name: string;
        email: string;
        faculty: string;
        department: string;
        admissionYear: number;
        role: import(".prisma/client").$Enums.Role;
        id: string;
    }>;
    changePassword(userId: string, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
}
