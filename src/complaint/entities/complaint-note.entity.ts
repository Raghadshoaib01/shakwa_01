// complaint/entities/complaint-note.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  Unique,
} from 'typeorm';
import { Complaint } from './complaint.entity';
import { User } from 'src/user/entities/user.entity';

@Entity('complaint_notes')
export class ComplaintNote {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  
@Column({ type: 'varchar', length: 500 })
note: string;

  
  @ManyToOne(() => Complaint, (complaint) => complaint.notes, {
    onDelete: 'CASCADE',
  })
  complaint: Complaint;

  @ManyToOne(() => User)
  employee: User;

  @CreateDateColumn()
  createdAt: Date;
}
