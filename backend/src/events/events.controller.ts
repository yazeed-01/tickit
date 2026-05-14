import {
  Controller, Get, Post, Patch, Delete, Body, Param,
  Query, UseGuards, UploadedFile, UseInterceptors, BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { EventsService } from './events.service';
import { CreateEventDto, UpdateEventDto, EventFilterDto } from './dto/event.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ORGANIZER, Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create event (Organizer/Admin)' })
  create(@Body() dto: CreateEventDto, @GetUser('id') userId: string) {
    return this.eventsService.create(dto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'List events with filters and pagination' })
  findAll(@Query() filters: EventFilterDto) {
    return this.eventsService.findAll(filters);
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ORGANIZER, Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List events I organize' })
  findMine(@GetUser('id') userId: string, @GetUser('role') role: Role) {
    return this.eventsService.findMine(userId, role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get event details' })
  findOne(@Param('id') id: string) {
    return this.eventsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ORGANIZER, Role.ADMIN)
  @ApiBearerAuth()
  update(@Param('id') id: string, @Body() dto: UpdateEventDto, @GetUser('id') userId: string, @GetUser('role') role: Role) {
    return this.eventsService.update(id, dto, userId, role);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ORGANIZER, Role.ADMIN)
  @ApiBearerAuth()
  remove(@Param('id') id: string, @GetUser('id') userId: string, @GetUser('role') role: Role) {
    return this.eventsService.remove(id, userId, role);
  }

  @Patch(':id/close')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ORGANIZER, Role.ADMIN)
  @ApiBearerAuth()
  closeRegistration(@Param('id') id: string, @GetUser('id') userId: string, @GetUser('role') role: Role) {
    return this.eventsService.closeRegistration(id, userId, role);
  }

  @Patch(':id/complete')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ORGANIZER, Role.ADMIN)
  @ApiBearerAuth()
  markCompleted(@Param('id') id: string, @GetUser('id') userId: string, @GetUser('role') role: Role) {
    return this.eventsService.markCompleted(id, userId, role);
  }

  @Get(':id/attendees')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ORGANIZER, Role.ADMIN)
  @ApiBearerAuth()
  getAttendees(@Param('id') id: string, @GetUser('id') userId: string, @GetUser('role') role: Role) {
    return this.eventsService.getAttendees(id, userId, role);
  }

  @Post(':id/image')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ORGANIZER, Role.ADMIN)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
  async uploadImage(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @GetUser('id') userId: string,
    @GetUser('role') role: Role,
  ) {
    if (!file) throw new BadRequestException('No file provided');
    if (!file.mimetype.startsWith('image/')) throw new BadRequestException('File must be an image');
    // ownership check
    await this.eventsService.assertCanEdit(id, userId, role);
    const url = await this.cloudinary.uploadImage(file.buffer, 'campus-events');
    return this.eventsService.updateImage(id, url);
  }
}
