import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  CreateDateColumn,
  UpdateDateColumn,
  JoinTable,
  OneToMany,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { ComplaintType } from 'src/complaint-type/complaint-type.entity';
import { Complaint } from 'src/complaint/entities/complaint.entity';

@Entity('organizations')
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @ManyToMany(() => User, (user) => user.organizations)
  @JoinTable({
    name: 'user_organizations',  
    joinColumn: { name: 'organization_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'user_id', referencedColumnName: 'id' },
  })
  users: User[];

 @OneToMany(() => ComplaintType, (type) => type.organization)
complaintTypes: ComplaintType[];

@OneToMany(() => Complaint, (complaint) => complaint.organization)
complaints: Complaint[];


  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
