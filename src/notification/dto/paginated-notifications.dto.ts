// src/notification/dto/paginated-notifications.dto.ts

export class NotificationDto {
  id: string;
  type: string;
  title: string;
  message: string;
  referenceId?: string;
  createdAt: Date;
  read: boolean;
}

export class PaginatedNotificationsDto {
  total: number;           // إجمالي الإشعارات للمستخدم
  unreadCount: number;     // عدد الإشعارات غير المقروءة
  page: number;            // الصفحة الحالية
  limit: number;           // عدد العناصر في الصفحة
  data: NotificationDto[]; // الإشعارات في الصفحة الحالية
}
