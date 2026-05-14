import {
  IsString, IsDateString, IsInt, IsEnum, IsOptional,
  IsNumber, IsPositive, Min, MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { EventType, Category } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateEventDto {
  @ApiProperty({ example: 'Introduction to Machine Learning' })
  @IsString()
  @MaxLength(200)
  title: string;

  @ApiProperty({ example: 'A hands-on workshop covering ML fundamentals...' })
  @IsString()
  description: string;

  @ApiProperty({ example: 'Computer Science Department' })
  @IsString()
  department: string;

  @ApiProperty({ example: '2026-05-20T10:00:00Z' })
  @IsDateString()
  date: string;

  @ApiProperty({ example: 'Building A, Room 101' })
  @IsString()
  location: string;

  @ApiPropertyOptional({ example: 24.7136 })
  @IsOptional()
  @IsNumber()
  lat?: number;

  @ApiPropertyOptional({ example: 46.6753 })
  @IsOptional()
  @IsNumber()
  lng?: number;

  @ApiProperty({ example: 50 })
  @IsInt()
  @IsPositive()
  capacity: number;

  @ApiProperty({ enum: Category })
  @IsEnum(Category)
  category: Category;

  @ApiProperty({ enum: EventType })
  @IsEnum(EventType)
  type: EventType;
}

export class UpdateEventDto extends PartialType(CreateEventDto) {}

export class EventFilterDto {
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() department?: string;
  @ApiPropertyOptional() @IsOptional() @IsEnum(Category) category?: Category;
  @ApiPropertyOptional() @IsOptional() @IsEnum(EventType) type?: EventType;
  @ApiPropertyOptional() @IsOptional() @IsDateString() date?: string;
  @ApiPropertyOptional() @IsOptional() available?: string;
  @ApiPropertyOptional({ default: 1 }) @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number = 1;
  @ApiPropertyOptional({ default: 12 }) @IsOptional() @Type(() => Number) @IsInt() @Min(1) limit?: number = 12;
}
