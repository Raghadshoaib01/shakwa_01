import { WebSocketGateway, WebSocketServer, SubscribeMessage, OnGatewayConnection } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: { origin: '*' }, // السماح بالـ CORS لكل الـ frontends مؤقتًا
})
export class NotificationsGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    // عند اتصال المستخدم، يجب أن يرسل الـ userId في query
    const userId = client.handshake.query.userId as string;
    if (!userId) {
      client.disconnect();
      return;
    }

    // انضمام العميل إلى room خاص به
    client.join(userId);
    console.log(`User ${userId} connected to WebSocket`);
  }

  // دالة لإرسال إشعار لمستخدم محدد
  sendNotificationToUser(userId: string, message: string) {
    this.server.to(userId).emit('notification', message);
    console.log(`Sent notification to ${userId}: ${message}`);
  }
}
