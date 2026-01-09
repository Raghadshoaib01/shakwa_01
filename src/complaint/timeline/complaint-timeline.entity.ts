import { User } from "src/user/entities/user.entity";
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Complaint } from "../entities/complaint.entity";

export enum ComplaintAction {
  CREATED = 'COMPLAINT_CREATED',
  STATUS_UPDATED = 'STATUS_UPDATED',
  NOTE_ADDED = 'NOTE_ADDED',
  ATTACHMENTS_REQUESTED = 'ATTACHMENTS_REQUESTED',
  ATTACHMENTS_UPLOADED = 'ATTACHMENTS_UPLOADED',
}

@Entity('complaint_timeline')
export class ComplaintTimeline {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Complaint, { onDelete: 'CASCADE' })
  complaint: Complaint;

  @Column()
  action: string; // STATUS_CHANGED, NOTE_ADDED ...

  // @Column({ nullable: true })
  // oldValue: string;

  // @Column({ nullable: true })
  // newValue: string;

  @Column({ nullable: false })
message: string;

  @ManyToOne(() => User)
  performedBy: User;

  @CreateDateColumn()
  createdAt: Date;
}
