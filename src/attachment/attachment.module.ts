import { Module } from '@nestjs/common';
import { AttachmentService } from './attachment.service';
import { AttachmentController } from './attachment.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Attachment } from './entities/attachment.entity';
import { Complaint } from 'src/complaint/entities/complaint.entity';

@Module({
  imports:[TypeOrmModule.forFeature([Attachment,Complaint])],
  providers: [AttachmentService],
  controllers: [AttachmentController]
})
export class AttachmentModule {}
