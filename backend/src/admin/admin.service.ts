import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getUsers(page = 1, limit = 20, search?: string) {
    const where: Prisma.UserWhereInput = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { department: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true, name: true, email: true, role: true, faculty: true,
          department: true, admissionYear: true, isBlocked: true, createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);
    return {
      data: users,
      meta: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) },
    };
  }

  async toggleBlock(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return this.prisma.user.update({
      where: { id: userId },
      data: { isBlocked: !user.isBlocked },
      select: { id: true, name: true, email: true, isBlocked: true },
    });
  }

  async deleteUser(userId: string) {
    return this.prisma.user.delete({ where: { id: userId } });
  }

  async getAllEvents(page = 1, limit = 20, search?: string) {
    const where: Prisma.EventWhereInput = search
      ? { title: { contains: search, mode: 'insensitive' } }
      : {};
    const [events, total] = await Promise.all([
      this.prisma.event.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          organizer: { select: { id: true, name: true, email: true } },
          _count: { select: { reservations: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.event.count({ where }),
    ]);
    return {
      data: events,
      meta: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) },
    };
  }

  async deleteEvent(eventId: string) {
    return this.prisma.event.delete({ where: { id: eventId } });
  }

  async getSystemStats() {
    const [
      totalUsers, studentCount, organizerCount, adminCount, blockedCount,
      totalEvents, openEvents, completedEvents,
      totalReservations, activeReservations, attendedCount,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: 'STUDENT' } }),
      this.prisma.user.count({ where: { role: 'ORGANIZER' } }),
      this.prisma.user.count({ where: { role: 'ADMIN' } }),
      this.prisma.user.count({ where: { isBlocked: true } }),
      this.prisma.event.count(),
      this.prisma.event.count({ where: { status: 'OPEN' } }),
      this.prisma.event.count({ where: { status: 'COMPLETED' } }),
      this.prisma.reservation.count(),
      this.prisma.reservation.count({ where: { status: 'RESERVED' } }),
      this.prisma.reservation.count({ where: { status: 'ATTENDED' } }),
    ]);
    return {
      users: { total: totalUsers, students: studentCount, organizers: organizerCount, admins: adminCount, blocked: blockedCount },
      events: { total: totalEvents, open: openEvents, completed: completedEvents },
      reservations: { total: totalReservations, active: activeReservations, attended: attendedCount },
    };
  }
}
