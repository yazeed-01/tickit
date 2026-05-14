import { IsEmail, IsString, IsInt, IsEnum, MinLength, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class RegisterDto {
  @ApiProperty({ example: 'Ahmed Al-Rashidi' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'ahmed@university.edu' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'Faculty of Computing' })
  @IsString()
  faculty: string;

  @ApiProperty({ example: 'Computer Science' })
  @IsString()
  department: string;

  @ApiProperty({ example: 2023 })
  @IsInt()
  @Min(2000)
  @Max(2030)
  admissionYear: number;

  @ApiProperty({ enum: ['STUDENT', 'ORGANIZER'], default: 'STUDENT' })
  @IsEnum(['STUDENT', 'ORGANIZER'])
  role: Role;
}

export class LoginDto {
  @ApiProperty({ example: 'ahmed@university.edu' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty()
  @IsString()
  refreshToken: string;
}
