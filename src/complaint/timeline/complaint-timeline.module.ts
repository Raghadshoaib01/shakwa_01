import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ComplaintTimeline } from "./complaint-timeline.entity";
import { ComplaintTimelineService } from "./complaint-timeline.service";
import { Complaint } from "../entities/complaint.entity";
import { User } from "src/user/entities/user.entity";

@Module({
  imports: [TypeOrmModule.forFeature([ComplaintTimeline, Complaint, User])],
  providers: [ComplaintTimelineService],
  exports: [ComplaintTimelineService],
})
export class ComplaintTimelineModule {}
