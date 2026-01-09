import { Module } from '@nestjs/common';
import { ComplaintTypeService } from './complaint-type.service';
import { ComplaintTypeController } from './complaint-type.controller';
import { Organization } from 'src/organization/entities/organization.entity';
import { ComplaintType } from './complaint-type.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Complaint } from 'src/complaint/entities/complaint.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Organization,Complaint, ComplaintType])],
  providers: [ComplaintTypeService],
  controllers: [ComplaintTypeController],
    exports: [ComplaintTypeService],     

})
export class ComplaintTypeModule {}
