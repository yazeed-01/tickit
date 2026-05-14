import { Controller, Post, Delete, Patch, Get, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IsString } from 'class-validator';
import { TicketsService } from './tickets.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';

class ScanQrDto {
  @ApiProperty() @IsString() qrData: string;
}

@ApiTags('Tickets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post('reserve/:eventId')
  @Roles(Role.STUDENT, Role.ORGANIZER, Role.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Reserve a ticket for an event' })
  reserve(@Param('eventId') eventId: string, @GetUser('id') userId: string) {
    return this.ticketsService.reserve(eventId, userId);
  }

  @Delete(':reservationId')
  @ApiOperation({ summary: 'Cancel a reservation' })
  cancel(@Param('reservationId') reservationId: string, @GetUser('id') userId: string) {
    return this.ticketsService.cancel(reservationId, userId);
  }

  @Get('my')
  @ApiOperation({ summary: 'My tickets' })
  getMyTickets(@GetUser('id') userId: string) {
    return this.ticketsService.getMyTickets(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single reservation' })
  getOne(@Param('id') id: string, @GetUser('id') userId: string, @GetUser('role') role: Role) {
    return this.ticketsService.getOne(id, userId, role);
  }

  @Post('scan')
  @Roles(Role.ORGANIZER, Role.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Scan QR code to mark attendance' })
  scan(@Body() dto: ScanQrDto, @GetUser('id') userId: string, @GetUser('role') role: Role) {
    return this.ticketsService.scanQr(dto.qrData, userId, role);
  }

  @Patch(':reservationId/mark-absent')
  @Roles(Role.ORGANIZER, Role.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Mark a reservation as absent' })
  markAbsent(
    @Param('reservationId') reservationId: string,
    @GetUser('id') userId: string,
    @GetUser('role') role: Role,
  ) {
    return this.ticketsService.markAbsent(reservationId, userId, role);
  }
}
