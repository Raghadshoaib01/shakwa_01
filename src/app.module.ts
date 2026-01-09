import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import * as sgMail from '@sendgrid/mail';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { OtpModule } from './otp/otp.module';
import { RolesGuard } from './common/guards/roles.guard';
import { RedisModule } from './redis/redis.module';
import { OrganizationModule } from './organization/organization.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { ComplaintModule } from './complaint/complaint.module';
import { ComplaintTypeModule } from './complaint-type/complaint-type.module';
import { AttachmentModule } from './attachment/attachment.module';
import { SeederModule } from './seeder/seeder.module';
import { NotificationModule } from './notification/notification.module';
import { EventEmitterModule } from '@nestjs/event-emitter';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // يجعل env متاح بكل المشروع
    }),
    TypeOrmModule.forRoot({
       type: 'mysql',
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        username: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,   // عدلي حسب الإعداد عندك
        database: process.env.DB_NAME,
        autoLoadEntities: true,
        synchronize: true,
    }),
    EventEmitterModule.forRoot(),
   // Modules 
    UserModule,
    AuthModule,
    OtpModule,
    RedisModule,
    OrganizationModule,
    ComplaintModule,
    ComplaintTypeModule,
    AttachmentModule,
    NotificationModule,
    
  ],
  controllers: [AppController],
  providers: [ AppService],
})
export class AppModule {
   constructor() {
     sgMail.setApiKey (process.env.SENDGRID_API_KEY)
  }
}
