import { OnEvent } from '@nestjs/event-emitter';
import { Injectable } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationType } from './notification.entity';

@Injectable()
export class NotificationListener {
  constructor(
    private readonly notificationService: NotificationService,
  ) {}

  @OnEvent('complaint.status.updated')
  async handleComplaintStatusUpdated(payload: {
    complaintId: string;
    userId: string;
    oldStatus: string;
    newStatus: string;
  }) {
    await this.notificationService.createNotification(
      payload.userId,
      NotificationType.STATUS_UPDATED,
     'Complaint Status Updated',
  `Your complaint status has been updated from '${payload.oldStatus}' to '${payload.newStatus}'`,
  payload.complaintId,
    );
  }

  @OnEvent('complaint.attachment.requested')
async handleAttachmentRequested(payload: { complaintId: string; userId: string; message: string }) {
  await this.notificationService.createNotification(
    payload.userId,
    NotificationType.ATTACHMENT_REQUESTED,
    'Complaint Attachment Requested',
    payload.message,
    payload.complaintId,
  );
}

@OnEvent('complaint.attachment.uploaded')
async handleAttachmentUploaded(payload: { complaintId: string; userId: string; message: string }) {
  await this.notificationService.createNotification(
    payload.userId,
    NotificationType.ATTACHMENT_UPLOADED,
    'New Attachments Uploaded',
    payload.message,
    payload.complaintId,
  );
}

}
