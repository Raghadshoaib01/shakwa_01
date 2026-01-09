import { Entity, ManyToMany,Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { UserRole } from '../user-role.enum';
import { Organization } from '../../organization/entities/organization.entity';
import { Complaint } from 'src/complaint/entities/complaint.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ nullable: true})
  phone: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
refreshToken?: string;

@Column({ type: 'varchar', nullable: true })
deviceToken?: string;

  @ManyToMany(() => Organization, (org) => org.users)
  organizations: Organization[];

  @OneToMany(() => Complaint, (complaint) => complaint.user)
complaints: Complaint[];

@OneToMany(() => Complaint, (complaint) => complaint.assignedTo)
assignedComplaints: Complaint[];

}
