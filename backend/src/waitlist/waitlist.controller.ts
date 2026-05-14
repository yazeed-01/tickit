import { Controller, Post, Delete, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { WaitlistService } from './waitlist.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';

@ApiTags('Waitlist') @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Controller('waitlist')
export class WaitlistController {
  constructor(private readonly waitlistService: WaitlistService) {}
  @Post(':eventId') join(@Param('eventId') eventId: string, @GetUser('id') userId: string) { return this.waitlistService.join(eventId, userId); }
  @Delete(':eventId') leave(@Param('eventId') eventId: string, @GetUser('id') userId: string) { return this.waitlistService.leave(eventId, userId); }
  @Get('my') getMyWaitlists(@GetUser('id') userId: string) { return this.waitlistService.getMyWaitlists(userId); }
  @Get(':eventId') getWaitlist(@Param('eventId') eventId: string) { return this.waitlistService.getWaitlist(eventId); }
}
