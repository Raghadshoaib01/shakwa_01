import { forwardRef, Module } from '@nestjs/common';
import { ComplaintController } from './complaint.controller';
import { ComplaintService } from './complaint.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Complaint } from './entities/complaint.entity';
import { ComplaintType } from 'src/complaint-type/complaint-type.entity';
import { Attachment } from 'src/attachment/entities/attachment.entity';
import { Organization } from 'src/organization/entities/organization.entity';
import { User } from 'src/user/entities/user.entity';
import { ComplaintTypeModule } from 'src/complaint-type/complaint-type.module';
import { OrganizationModule } from 'src/organization/organization.module';
import { ComplaintNote } from './entities/complaint-note.entity';
import { ComplaintTimelineModule } from './timeline/complaint-timeline.module';
import { ComplaintTimelineInterceptor } from './interceptors/complaint-timeline.interceptor';
import { ComplaintTimelineService } from './timeline/complaint-timeline.service';
import { ComplaintTimeline } from './timeline/complaint-timeline.entity';
import { ComplaintReportService } from './complaint-reports/complaint-reports.service';
import { ComplaintReportController } from './complaint-reports/complaint-reports.controller';
import { CsvExporter } from './complaint-reports/exporters/csv.exporter';
import { PdfExporter } from './complaint-reports/exporters/pdf.exporter';

@Module({
   imports: [    ComplaintTypeModule, 
    TypeOrmModule.forFeature([Complaint, ComplaintType,Attachment,Organization,ComplaintNote,User,ComplaintTimeline,]),
      forwardRef(() => OrganizationModule),  
    ComplaintTimelineModule,

  ],
  controllers: [ComplaintController, ComplaintReportController],
  providers: [ComplaintService,
        ComplaintTimelineService,
        ComplaintTimelineInterceptor,
        ComplaintReportService,
        CsvExporter,
    PdfExporter,
  ]
})
export class ComplaintModule {}
