import { Controller, Post, Body, Req, UseGuards, Get, Param, Patch, BadRequestException, UseInterceptors, UploadedFiles, UseFilters, Query } from '@nestjs/common';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { ComplaintService } from './complaint.service';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { ComplaintStatus } from './entities/complaint.entity';
import { FilesInterceptor } from '@nestjs/platform-express';
import { MulterExceptionFilter } from 'src/common/multer/multer-exception.filter';
import { multerComplaintOptions } from 'src/common/multer/multer.config';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { UserRole } from 'src/user/user-role.enum';
import { RequestAttachmentsDto } from './dto/request-attachments.dto';
import { SubmitAttachmentsDto } from './dto/submit-attachments.dto';
import { CreateComplaintNoteDto } from './dto/create-complaint-note.dto';
import { ComplaintTimelineInterceptor } from './interceptors/complaint-timeline.interceptor';
import { TrackComplaintAction } from './decorators/track-complaint-action.decorator';
import { UpdateStatusDto } from './dto/update-status.dto';
import { ComplaintAction } from './timeline/complaint-timeline.entity';
import { ComplaintTimelineService } from './timeline/complaint-timeline.service';
import { PaginationDto } from './dto/pagination.dto';

@UseInterceptors(ComplaintTimelineInterceptor)
@Controller('complaints')
export class ComplaintController {
  constructor(
    private readonly complaintService: ComplaintService,
    private readonly complaintTimelineService: ComplaintTimelineService,
  ) {}
//1
@Post()
@UseGuards(JwtAuthGuard,RolesGuard)
@Roles(UserRole.USER)
@TrackComplaintAction('COMPLAINT_CREATED')

@UseInterceptors(FilesInterceptor('attachments', 5, multerComplaintOptions))
@UseFilters(MulterExceptionFilter)
async createComplaint(
  @Req() req,
  @UploadedFiles() files: Express.Multer.File[],
) {
  // إذا كان location string (form-data)
   const body = req.body;

  // تحويل location من string → object
  if (body.location) {
    try {
      body.location = JSON.parse(body.location);
    } catch (err) {
      throw new BadRequestException('Invalid JSON in location');
    }
  }

  // التحقق اليدوي (بدل DTO القديم)
  if (!body.description || body.description.trim() === "") {
    throw new BadRequestException("description is required");
  }
  if (!body.organizationId) {
    throw new BadRequestException("organizationId is required");
  }
  if (!body.typeId) {
    throw new BadRequestException("typeId is required");
  }
  return this.complaintService.createComplaintWithAttachments(
    body,
    files,
    req.user.id,
  );
}
//2
@Get('all')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
async getAllComplaints() {
  return this.complaintService.findAllComplaints();
}


//3. get all notes
@Get('notes')
@UseGuards(JwtAuthGuard,RolesGuard)
@Roles(UserRole.ADMIN)
async getAllNotes(@Req() req) {
  return this.complaintService.getAllNotesForAdmin(req.user);
}

  //4 جلب كل الشكاوى لمستخدم محدد
  @Get('my-complaints')
  @UseGuards(JwtAuthGuard)
  async getMyComplaints(@Req() req,
// this for paging
// @Query() paginationDto: PaginationDto
) {
  const userId = req.user.id; // from JWT payload
  return this.complaintService.getComplaintsByUser(userId,
     // this for paging
   // paginationDto
  );
}
  //4 جلب كل الشكاوى لمستخدم محدد
  @Get('my-complaints-2')
  @UseGuards(JwtAuthGuard)
  async getMyComplaints2(@Req() req,
// this for paging
// @Query() paginationDto: PaginationDto
) {
  const userId = req.user.id; // from JWT payload
  return this.complaintService.getComplaintsByUser2(userId,
     // this for paging
   // paginationDto
  );
}

//5 جلب جميع الشكاوى لمنظمة معينة 
@Get('organization/:orgId')
@UseGuards(JwtAuthGuard)
async getComplaintsByOrganization(@Param('orgId') orgId: string, @Req() req) {
  return this.complaintService.findAllComplaintsByOrganization(orgId, req.user);
}
//11
@Get('my-assigned')
  @UseGuards(JwtAuthGuard)
  @UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.EMPLOYEE)
  async getMyAssignedComplaints(@Req() req) {
    return this.complaintService.findAllAssignedToEmployee(req.user);
  }

//6
//fine one comp
@Get(':id')
@UseGuards(JwtAuthGuard)
async findOne(@Param('id') id: string, @Req() req) {
  return this.complaintService.findOneComplaint(id, req.user);
}
//7 PATCH /complaints/:id/status
@Patch(':id/status')
@UseGuards(JwtAuthGuard,RolesGuard)
@Roles(UserRole.EMPLOYEE, UserRole.ADMIN)
@TrackComplaintAction(ComplaintAction.STATUS_UPDATED)
//@UseInterceptors(ComplaintTimelineInterceptor)
async updateComplaintStatus(
  @Param('id') complaintId: string,
  @Body() dto: UpdateStatusDto,
  @Req() req,
) {
  return this.complaintService.updateStatus(
    complaintId,
    dto,
    req.user,
  );
}
//8
@Post(':id/request-attachments')
@TrackComplaintAction(ComplaintAction.ATTACHMENTS_REQUESTED)
@UseGuards(JwtAuthGuard,RolesGuard)
@Roles(UserRole.EMPLOYEE)
async requestAttachments(
  @Param('id') complaintId: string,
  @Body() dto: RequestAttachmentsDto,
  @Req() req,
) {
  return this.complaintService.requestAdditionalAttachments(complaintId, dto, req.user);
}
//9
@Post(':id/attachments')
@UseGuards(JwtAuthGuard)
@TrackComplaintAction(ComplaintAction.ATTACHMENTS_UPLOADED)
@UseInterceptors(
  FilesInterceptor(
    'files',
    5,
    multerComplaintOptions,
  ),
)
@UseFilters(MulterExceptionFilter)
async uploadRequestedAttachments(
  @Param('id') complaintId: string,
  @UploadedFiles() files: Express.Multer.File[],
  @Req() req,
) {
  return this.complaintService.uploadAdditionalAttachments(
    complaintId,
    files,
    req.user,
  );
}

//10. add note for a complaint
@Post(':id/notes')
@UseGuards(JwtAuthGuard)
@TrackComplaintAction(ComplaintAction.NOTE_ADDED)
async addNote(
  @Param('id') complaintId: string,
  @Body() dto: CreateComplaintNoteDto,
  @Req() req,
) {
  return this.complaintService.addNoteToComplaint(
    complaintId,
    dto,
    req.user,
  );
}

@Get('timeline/all')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
async getAllTimelines() {
  return this.complaintTimelineService.getAllTimelines();
}

@Get(':id/timeline')
@UseGuards(JwtAuthGuard)
async getComplaintTimeline(
  @Param('id') complaintId: string,
  @Req() req,
) {
  return this.complaintTimelineService.getTimelineForComplaint(
    complaintId,
    req.user,
  );
}

}
