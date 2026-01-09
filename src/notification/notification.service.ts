import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Notification, NotificationType } from './notification.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { NotificationsGateway } from './notifications.gateway';
import admin from 'src/config/firebase-admin';
import { User } from '../user/entities/user.entity';
import { NotificationDto, PaginatedNotificationsDto } from './dto/paginated-notifications.dto';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private notifRepo: Repository<Notification>,
    private readonly gateway: NotificationsGateway,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async createNotification(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    referenceId?: string,
  ) {
    const notif = this.notifRepo.create({ userId, type, title, message, referenceId });
    const savedNotif = await this.notifRepo.save(notif);

    // إرسال الإشعار مباشرة للـ user عبر WebSocket
    this.gateway.sendNotificationToUser(userId, message);
//  Firebase Push (للموبايل)
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (user?.deviceToken) {
      try {
        const response = await admin.messaging().send({
          token: user.deviceToken,
          notification: {
            title,
            body: message,
          },
          data: {
            referenceId: referenceId ?? '',
            type,
          },
        });
        console.log('✅ Firebase notification sent successfully:', response);
      } catch (error) {
        console.error('❌ Firebase notification failed:', error.message);
      }
    } else {
      console.log('⚠️ No device token found for user', userId);
    }

    return savedNotif;
  }

  async getNotificationsForUserPaginated(
    userId: string,
    page = 1,
    limit = 10,
  ): Promise<PaginatedNotificationsDto> {
    const [notifications, total] = await this.notifRepo.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    const unreadCount = await this.notifRepo.count({
      where: { userId, isRead: false },
    });

    const data: NotificationDto[] = notifications.map((n) => ({
      id: n.id, type: n.type,
      title: n.title,
      message: n.message,
      referenceId: n.referenceId,
      createdAt: n.createdAt,
      read: n.isRead,
    }));

    return { total, unreadCount, page, limit, data };
  }
}
