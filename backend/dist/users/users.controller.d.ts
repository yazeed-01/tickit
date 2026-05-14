import { UsersService, UpdateProfileDto, ChangePasswordDto } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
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
