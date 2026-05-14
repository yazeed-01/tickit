import { Controller, Get, Patch, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';

@ApiTags('Notifications') @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}
  @Get() getMyNotifications(@GetUser('id') userId: string) { return this.notificationsService.getMyNotifications(userId); }
  @Get('unread-count') getUnreadCount(@GetUser('id') userId: string) { return this.notificationsService.getUnreadCount(userId); }
  @Patch('read-all') markAllRead(@GetUser('id') userId: string) { return this.notificationsService.markAllRead(userId); }
  @Patch(':id/read') markOneRead(@Param('id') id: string, @GetUser('id') userId: string) { return this.notificationsService.markOneRead(id, userId); }
}
