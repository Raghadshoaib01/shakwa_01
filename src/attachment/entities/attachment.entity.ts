import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { Complaint } from 'src/complaint/entities/complaint.entity';

@Entity('attachments')
export class Attachment {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  
@Column({ nullable: false })
filename: string;

@Column({ nullable: false })
filepath: string;

@Column({ nullable: true })
mimetype?: string;

  @ManyToOne(() => Complaint, (complaint) => complaint.attachments, {
    onDelete: 'CASCADE',
  })
  complaint: Complaint;

  @CreateDateColumn()
  createdAt: Date;
}
