import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('event/:id')
  @Roles(Role.ORGANIZER, Role.ADMIN)
  getEventStats(
    @Param('id') id: string,
    @GetUser('id') userId: string,
    @GetUser('role') role: Role,
  ) {
    return this.analyticsService.getEventStats(id, userId, role);
  }

  @Get('organizer')
  @Roles(Role.ORGANIZER, Role.ADMIN)
  getOrganizerStats(@GetUser('id') userId: string) {
    return this.analyticsService.getOrganizerStats(userId);
  }

  @Get('admin')
  @Roles(Role.ADMIN)
  getAdminStats() {
    return this.analyticsService.getAdminStats();
  }
}
