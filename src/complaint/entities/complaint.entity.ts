import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  JoinColumn,
  VersionColumn,
} from 'typeorm';

import { User } from 'src/user/entities/user.entity';
import { Organization } from 'src/organization/entities/organization.entity';
import { ComplaintType } from 'src/complaint-type/complaint-type.entity';
import { Attachment } from 'src/attachment/entities/attachment.entity';
import { ComplaintNote } from './complaint-note.entity';
import { ComplaintTimeline } from '../timeline/complaint-timeline.entity';

export enum ComplaintStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  RESOLVED = 'resolved',
  REJECTED = 'rejected',
}

@Entity('complaints')
export class Complaint {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  description: string;

  @Column({
  type: 'enum',
  enum: ComplaintStatus,
  default: ComplaintStatus.PENDING,
})
status: ComplaintStatus;

  // الموقع
  @Column({ type: 'simple-json', nullable: true })
  location?: {
    lat?: number;
    lng?: number;
    label?: string;
  };

  // الجهة Organization
  @ManyToOne(() => Organization, (org) => org.complaints, {
    eager: true,
    nullable: false,
  })
  organization: Organization;

  
@Column()
organizationId: string;

  // نوع الشكوى ComplaintType
  @ManyToOne(() => ComplaintType, (type) => type.complaints)
  type: ComplaintType;

@Column()
typeId: string;

  // المستخدم صاحب الشكوى
  @ManyToOne(() => User, (user) => user.complaints, {
    nullable: false,
  })
  user: User;

  @ManyToOne(() => User, (user) => user.assignedComplaints)
  @JoinColumn({ name: 'assignedToId' })
  assignedTo: User;

  // المرفقات
  @OneToMany(() => Attachment, (att) => att.complaint, {
    cascade: true,
  })
  attachments: Attachment[];

  @OneToMany(() => ComplaintNote, (note) => note.complaint)
  notes: ComplaintNote[];
  
  @OneToMany(
  () => ComplaintTimeline,
  timeline => timeline.complaint,
)
timeline: ComplaintTimeline[];
  @CreateDateColumn()
  createdAt: Date;

  @VersionColumn()
version: number;

}
