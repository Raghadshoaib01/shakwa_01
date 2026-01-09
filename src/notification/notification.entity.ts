import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export enum NotificationType {
  STATUS_UPDATED = 'COMPLAINT_STATUS_UPDATED',
   ATTACHMENT_REQUESTED = 'COMPLAINT_ATTACHMENT_REQUESTED',
  ATTACHMENT_UPLOADED = 'COMPLAINT_ATTACHMENT_UPLOADED',
}

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ type: 'enum', enum: NotificationType })
  type: NotificationType;

  @Column()
  title: string;

  @Column()
  message: string;

  @Column({ default: false })
  isRead: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ nullable: true })
  referenceId?: string; // رقم الشكوى
}
