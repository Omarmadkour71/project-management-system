import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: true,
    credentials: true,
  },
})
export class BoardGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  public server: Server;

  constructor(private jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    try {
      const cookieHeader = client.handshake.headers.cookie;
      if (!cookieHeader) {
        throw new Error('No Cookies found');
      }

      const token = cookieHeader
        .split(';')
        .find((c) => c.trim().startsWith('access_token='))
        ?.split('=')[1];

      if (!token) {
        throw new Error('No access token found');
      }

      const payload = await this.jwtService.verifyAsync(token);
      client.data.user = payload;

      console.log(
        `✅ Client connected: ${client.id} (User ID: ${payload.sub})`,
      );
    } catch (error) {
      console.log(`Connection Rejected: ${client.id}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`Client Disconnected: ${client.id}`);
  }

  @SubscribeMessage('joinBoard')
  async handleJoinBoard(client: Socket, boardId: string) {
    const roomName = `Board_${boardId}`;

    await client.join(roomName);
    console.log(`user ${client.data.user.email} has joined room ${roomName}`);

    return { event: 'joined', data: 'Successfully joined ${roomName}' };
  }
}
