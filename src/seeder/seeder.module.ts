import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/user/entities/user.entity';
import { Organization } from 'src/organization/entities/organization.entity';
import { ComplaintType } from 'src/complaint-type/complaint-type.entity';
import { Complaint } from 'src/complaint/entities/complaint.entity';
import { Attachment } from 'src/attachment/entities/attachment.entity';
import { ComplaintNote } from 'src/complaint/entities/complaint-note.entity';
import { ComplaintTimeline } from 'src/complaint/timeline/complaint-timeline.entity';
import { UsersSeeder } from './users.seeder';
import { OrganizationsSeeder } from './organizations.seeder';
import { ComplaintTypesSeeder } from './complaint-types.seeder';
import { ComplaintsSeeder } from './complaints.seeder';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Organization,
      ComplaintType,
      Complaint,
      Attachment,
      ComplaintNote,
      ComplaintTimeline,
    ]),
  ],
  providers: [
    UsersSeeder,
    OrganizationsSeeder,
    ComplaintTypesSeeder,
    ComplaintsSeeder,
  ],
  exports: [
    UsersSeeder,
    OrganizationsSeeder,
    ComplaintTypesSeeder,
    ComplaintsSeeder,
  ],
})
export class SeederModule {}
