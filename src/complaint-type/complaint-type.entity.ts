import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { Organization } from 'src/organization/entities/organization.entity';
import { Complaint } from 'src/complaint/entities/complaint.entity';

@Entity('complaint_types')
export class ComplaintType {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string; // اسم نوع الشكوى

   @ManyToOne(() => Organization, (org) => org.complaintTypes)
  organization: Organization;

  @OneToMany(() => Complaint, (complaint) => complaint.type)
complaints: Complaint[];

  @Column({ default: true })
  active: boolean; // لتفعيل/تعطيل نوع الشكوى
}
