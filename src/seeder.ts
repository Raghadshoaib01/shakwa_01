import { seeder } from 'nestjs-seeder';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeederModule } from './seeder/seeder.module';
import { User } from './user/entities/user.entity';
import { UsersSeeder } from './seeder/users.seeder';
import { Organization } from './organization/entities/organization.entity';
import { ComplaintType } from './complaint-type/complaint-type.entity';
import { Complaint } from './complaint/entities/complaint.entity';
import { Attachment } from './attachment/entities/attachment.entity';
import { ComplaintNote } from './complaint/entities/complaint-note.entity';
import { ComplaintTimeline } from './complaint/timeline/complaint-timeline.entity';
import { OrganizationsSeeder } from './seeder/organizations.seeder';
import { ComplaintTypesSeeder } from './seeder/complaint-types.seeder';
import { ComplaintsSeeder } from './seeder/complaints.seeder';

seeder({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: '',
      database: 'shakwa_db',
      autoLoadEntities: true,
      synchronize: true,
    }),
    TypeOrmModule.forFeature([
      User,
      Organization,
      ComplaintType,
      Complaint,
      Attachment,
      ComplaintNote,
      ComplaintTimeline,
    ]),
    SeederModule,
  ],
}).run([
  OrganizationsSeeder,      // أولاً: المنظمات
  ComplaintTypesSeeder,     // ثانياً: أنواع الشكاوى (تحتاج منظمات)
  UsersSeeder,              // ثالثاً: المستخدمين (admin + موظفين + مستخدمين عاديين)
  ComplaintsSeeder,         // أخيراً: الشكاوى (تحتاج كل ما سبق)
]);
