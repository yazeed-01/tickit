import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: { origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true },
  namespace: '/',
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(RealtimeGateway.name);
  private userSockets = new Map<string, Set<string>>();

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token =
        (client.handshake.auth?.token as string) ||
        (client.handshake.query?.token as string) ||
        (client.handshake.headers?.authorization as string)?.replace('Bearer ', '');
      if (!token) {
        client.disconnect();
        return;
      }
      const payload = this.jwtService.verify(token, {
        secret: this.configService.get('JWT_SECRET'),
      });
      const userId = payload.sub;
      client.data.userId = userId;
      client.join(`user:${userId}`);

      if (!this.userSockets.has(userId)) this.userSockets.set(userId, new Set());
      this.userSockets.get(userId)!.add(client.id);

      this.logger.log(`Connected: ${client.id} (user ${userId})`);
    } catch (err) {
      this.logger.warn(`Auth failed for socket ${client.id}: ${(err as Error).message}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data?.userId;
    if (userId && this.userSockets.has(userId)) {
      this.userSockets.get(userId)!.delete(client.id);
      if (this.userSockets.get(userId)!.size === 0) this.userSockets.delete(userId);
    }
  }

  @SubscribeMessage('join-event')
  handleJoinEvent(@ConnectedSocket() client: Socket, @MessageBody() data: { eventId: string }) {
    if (data?.eventId) client.join(`event:${data.eventId}`);
  }

  @SubscribeMessage('leave-event')
  handleLeaveEvent(@ConnectedSocket() client: Socket, @MessageBody() data: { eventId: string }) {
    if (data?.eventId) client.leave(`event:${data.eventId}`);
  }

  emitSeatUpdate(eventId: string, seatsLeft: number) {
    this.server.to(`event:${eventId}`).emit('seat-update', { eventId, seatsLeft });
  }

  emitNotification(userId: string, notification: { id?: string; type: string; message: string; createdAt?: Date }) {
    this.server.to(`user:${userId}`).emit('notification', notification);
  }

  emitWaitlistPromoted(userId: string, payload: { eventId: string; reservationId: string }) {
    this.server.to(`user:${userId}`).emit('waitlist-promoted', payload);
  }

  emitEventUpdated(eventId: string, payload: any) {
    this.server.to(`event:${eventId}`).emit('event-updated', payload);
  }
}
