import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from './notification.entity';
import { NotificationListener } from './notification.listener';
import { NotificationsGateway } from './notifications.gateway';
import { User } from 'src/user/entities/user.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Notification,User])],
  providers: [NotificationService,NotificationListener,NotificationsGateway],
  controllers: [NotificationController],
    exports: [NotificationsGateway,NotificationService], 
})
export class NotificationModule {}
