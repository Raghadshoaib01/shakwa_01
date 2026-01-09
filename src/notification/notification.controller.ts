// src/notification/notification.controller.ts
import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { NotificationService } from './notification.service';
import { PaginatedNotificationsDto } from './dto/paginated-notifications.dto';

@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

   @UseGuards(JwtAuthGuard)
  @Get()
  async getNotifications(
    @Req() req,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ): Promise<PaginatedNotificationsDto> {
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);

    return this.notificationService.getNotificationsForUserPaginated(
      req.user.id,
      pageNumber,
      limitNumber,
    );
  }
}
