import { Module,forwardRef } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { Organization } from './entities/organization.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationController } from './organization.controller';
import { User } from 'src/user/entities/user.entity';
import { UserModule } from 'src/user/user.module';
import { Repository } from 'typeorm';
import { ComplaintType } from 'src/complaint-type/complaint-type.entity';
import { ComplaintModule } from 'src/complaint/complaint.module';
@Module({
   imports: [TypeOrmModule.forFeature([Organization,User,ComplaintType]),
  forwardRef(() => UserModule),
  forwardRef(() => ComplaintModule), // 👈 إضافة ضرورية
],
  providers: [OrganizationService],
  controllers: [OrganizationController],
  exports: [OrganizationService], 

})
export class OrganizationModule {}
