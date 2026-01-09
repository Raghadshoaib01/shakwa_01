import { Injectable, NotFoundException, BadRequestException, ForbiddenException, Inject, forwardRef, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attachment } from 'src/attachment/entities/attachment.entity';
import { Complaint } from './entities/complaint.entity';
import { ComplaintType } from 'src/complaint-type/complaint-type.entity';
import { Organization } from 'src/organization/entities/organization.entity';
import { User } from 'src/user/entities/user.entity';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { ComplaintStatus } from './entities/complaint.entity';
import { UserRole } from 'src/user/user-role.enum';
import { OrganizationService } from 'src/organization/organization.service';
import { RequestAttachmentsDto } from './dto/request-attachments.dto';
import { SubmitAttachmentsDto } from './dto/submit-attachments.dto';
import { CreateComplaintNoteDto } from './dto/create-complaint-note.dto';
import { ComplaintNote } from './entities/complaint-note.entity';
import { NotificationType } from 'src/notification/notification.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UpdateStatusDto } from './dto/update-status.dto';

@Injectable()
export class ComplaintService {
  constructor(
    @InjectRepository(Complaint)
    private readonly compRepo: Repository<Complaint>,

    @InjectRepository(ComplaintType)
    private readonly typeRepo: Repository<ComplaintType>,

    @InjectRepository(Organization)
    private readonly orgRepo: Repository<Organization>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

     @InjectRepository(ComplaintNote)
  private readonly noteRepo: Repository<ComplaintNote>,

    @InjectRepository(Attachment)
    private attachmentRepo: Repository<Attachment>,

  private eventEmitter: EventEmitter2,

     @Inject(forwardRef(() => OrganizationService)) // إذا هناك circular dependency
     private readonly organizationService: OrganizationService,
  ) {}
 
 async createComplaintWithAttachments(
  dto: CreateComplaintDto,
  files: Express.Multer.File[],
  userId: string,
) {
  
  // 1) جلب العلاقات
  const org = await this.orgRepo.findOne({ where: { id: dto.organizationId } });
  if (!org) throw new NotFoundException('Organization not found');

  const type = await this.typeRepo.findOne({
    where: { id: dto.typeId, organization: { id: dto.organizationId } },
  });
  if (!type) {
    throw new BadRequestException(
      'Complaint type does not belong to this organization',
    );
  }

  const user = await this.userRepo.findOne({ where: { id: userId } });
  if (!user) throw new NotFoundException('User not found');

  // 2) إنشاء الشكوى
  const complaint = this.compRepo.create({
    description: dto.description,
    location: dto.location || null,
    organization: org,
    type: type,
    user: user,
  });

  await this.compRepo.save(complaint);

  // 3) المرفقات
  if (files && files.length > 0) {
    const attachments = files.map((file) =>
      this.attachmentRepo.create({
        complaint,
        filename: file.originalname,
        filepath: file.path,
      }),
    );

    await this.attachmentRepo.save(attachments);

  return {
  complaint: {
    id: complaint.id,
    description: complaint.description,
    location: complaint.location,
    organization: complaint.organization?.name,
    type: complaint.type?.name,
    userName: complaint.user.name},
  message: `Complaint created by ${user.name}` 
,
  attachments: attachments.map(a => ({
    filename: a.filename,
    filepath: a.filepath,
  })),
};


  }
  return {
    complaint:{
      id: complaint.id,
      description: complaint.description,
      location: complaint.location,
      organization: complaint.organization?.name,
      type: complaint.type?.name},
    message: `Complaint created by ${user.name}` 
};
}

async getComplaintsByUser(userId: string) {
  const complaints = await this.compRepo.createQueryBuilder('c')
    .leftJoinAndSelect('c.organization', 'org')
    .leftJoinAndSelect('c.type', 'type')
    .leftJoinAndSelect('c.user', 'user')
    .leftJoinAndSelect('c.assignedTo', 'assignedTo')
    .leftJoinAndSelect('c.attachments', 'attachments')
    .where('user.id = :userId', { userId })
    .orderBy('c.createdAt', 'DESC')
    .getMany();

  if (!complaints || complaints.length === 0) {
    return [];
  }

  return complaints.map(c => ({
    id: c.id,
    description: c.description,
    status: c.status,
    location: c.location,
    createdAt: c.createdAt,
    version: c.version,
    organization: c.organization ? {
      id: c.organization.id,
      name: c.organization.name,
    } : null,
    complaintType: c.type ? {
      id: c.type.id,
      name: c.type.name,
    } : null,
    user: c.user ? {
      id: c.user.id,
      name: c.user.name,
      email: c.user.email,
      phone: c.user.phone,
    } : null,
    assignedTo: c.assignedTo ? {
      id: c.assignedTo.id,
      name: c.assignedTo.name,
      email: c.assignedTo.email,
    } : null,
    attachments: c.attachments || [],
  }));
}

async getComplaintsByUser2(userId: string,
  // this for paging
  // paginationDto: PaginationDto
) {
  //const { page, limit } = paginationDto;
// this for paging start
  // const [complaints, total] = await this.compRepo.findAndCount({
  //   where: { user: { id: userId } },
  //   relations: ['organization', 'type'],
  //   skip: (page - 1) * limit,   // تجاوز العناصر السابقة
  //   take: limit,                // عدد العناصر لكل صفحة
  //   order: { createdAt: 'DESC' } // ترتيب حسب تاريخ الإنشاء
  // });
// this for paging end
  const complaints = await this.compRepo.find({
    where: { user: { id: userId } },
    relations: ['organization', 'type'],
  });

  if (!complaints || complaints.length === 0) {
    return {
      success: false,
      message: 'No complaints found for this user.',
      data: [],
      // this for paging 3 row
      // total: 0,
      // page,
      // lastPage: 0,
    };
  }

  return {
    success: true,
    message: 'Complaints retrieved successfully.',
    data: complaints.map(c => ({
      id: c.id,
      description: c.description,
      status: c.status,
      location: c.location,
      organizationName: c.organization?.name,
      typeName: c.type?.name,
      createdAt: c.createdAt,
    })),
    // this for paging 3 row
    //  total,                        // العدد الكلي للشكاوى
    // page,                         // الصفحة الحالية
    // lastPage: Math.ceil(total / limit), // آخر صفحة
  };
}

async getComplaintsByOrganization(orgId: string) {
  return this.compRepo.find({ where: { organization: { id: orgId } } });
}
async findAllComplaintsByOrganization(orgId: string, user: User) {
  const org = await this.organizationService.findById(orgId);
  if (!org) {
    throw new NotFoundException('Organization not found');
  }

  // user العادي ممنوع
  if (user.role === UserRole.USER) {
    throw new ForbiddenException('Users cannot access organization complaints');
  }

  // الموظف → يجب أن يكون ضمن نفس المنظمة
  if (user.role === UserRole.EMPLOYEE) {

    if (!user.organizations || user.organizations.length === 0) {
      throw new ForbiddenException('Employee has no assigned organizations');
    }

    if (!user.organizations.some(o => o.id === orgId)) {
      throw new ForbiddenException(
        'Employees can only access complaints of their own organization',
      );
    }
  }
// بناء شرط حسب الدور
  const query = this.compRepo.createQueryBuilder('c')
    .leftJoinAndSelect('c.organization', 'org')
    .leftJoinAndSelect('c.type', 'type')
    .leftJoinAndSelect('c.user', 'user')
    .leftJoinAndSelect('c.assignedTo', 'assignedTo')
    .leftJoinAndSelect('c.attachments', 'attachments')
    .where('org.id = :orgId', { orgId })
    .orderBy('c.createdAt', 'DESC');

  if (user.role === UserRole.EMPLOYEE) {
    // الموظف: فقط الشكاوى الخاصة بالمنظمة وحالتها pending
    query.andWhere('c.status = :status', { status: ComplaintStatus.PENDING });
  }
  
   const complaints = await query.getMany();

  if (!complaints || complaints.length === 0) {
    return [];
  }

  // إرجاع البيانات الكاملة مع العلاقات
  return complaints.map(c => ({
    id: c.id,
    description: c.description,
    status: c.status,
    location: c.location,
    createdAt: c.createdAt,
    version: c.version,
    organization: c.organization ? {
      id: c.organization.id,
      name: c.organization.name,
    } : null,
    complaintType: c.type ? {
      id: c.type.id,
      name: c.type.name,
    } : null,
    user: c.user ? {
      id: c.user.id,
      name: c.user.name,
      email: c.user.email,
      phone: c.user.phone,
    } : null,
    assignedTo: c.assignedTo ? {
      id: c.assignedTo.id,
      name: c.assignedTo.name,
      email: c.assignedTo.email,
    } : null,
    attachments: c.attachments || [],
  }));
  
}

//  PENDING = 'pending',
//   IN_PROGRESS = 'in_progress',
//   RESOLVED = 'resolved',
//   REJECTED = 'rejected',
async updateStatus(
  complaintId: string,
  dto: UpdateStatusDto,
  user: User,
) {
  
  //  جلب الشكوى مع المنظمة
  const complaint = await this.compRepo.findOne({
    where: { id: complaintId },
    relations: ['organization','user','assignedTo','type'],
  });

  if (!complaint) {
    throw new NotFoundException('Complaint not found');
  }
  if (complaint.version !== dto.version) {
  throw new ConflictException(
    'Complaint was updated by another user, please refresh',
  );
}

  // If user is not ADMIN, apply employee restrictions
  if (user.role !== UserRole.ADMIN) {
    //  التأكد أن الموظف ينتمي لنفس المنظمة
    if (!user.organizations?.some(o => o.id === complaint.organization.id)) {
      throw new ForbiddenException('Not allowed for this organization');
    }
    // إذا لم يكن هناك موظف معين → أول موظف يتدخل يصبح المسؤول
    if (!complaint.assignedTo) {
      const employee = await this.userRepo.findOne({ where: { id: user.id, role: UserRole.EMPLOYEE} });
      if (!employee) throw new NotFoundException('Employee not found');
      complaint.assignedTo = employee;
      //await this.compRepo.save(complaint);
    }
    // إذا الموظف ليس المسؤول → يمنع التغيير
    if (complaint.assignedTo && complaint.assignedTo.id !== user.id) {
      throw new ForbiddenException('You are not allowed to update this complaint,it is assigned to another employee');
    }
  }
  //  منع التعديل على الشكاوى المغلقة
  if (
    complaint.status === ComplaintStatus.RESOLVED ||
    complaint.status === ComplaintStatus.REJECTED
  ) {
    throw new BadRequestException('Cannot update a closed complaint');
  }
const newStatus=dto.status;
  //  منع نفس الحالة
  if (complaint.status === newStatus) {
    throw new BadRequestException('Complaint already in this status');
  }
  const oldValue = complaint.status;

const allowedTransitions: Record<ComplaintStatus, ComplaintStatus[]> = {
  [ComplaintStatus.PENDING]: [
    ComplaintStatus.IN_PROGRESS,
    ComplaintStatus.REJECTED,
  ],
  [ComplaintStatus.IN_PROGRESS]: [
    ComplaintStatus.RESOLVED,
  ],
  [ComplaintStatus.RESOLVED]: [],
  [ComplaintStatus.REJECTED]: [],
};

  if (
    !allowedTransitions[complaint.status]?.includes(newStatus)
  ) {
    throw new BadRequestException(
      `Cannot change status from ${complaint.status} to ${newStatus}`,
    );
  }

  //  تحديث الحالة
  complaint.status = newStatus;
  //await this.compRepo.save(complaint);
  const savedComplaint= await this.compRepo.save(complaint);

  // ⏭ لاحقًا:
  // - audit log
  // - notification

//event for notify
console.log('Emitting notification for complaint:', complaint.id, complaint.user.id);
  this.eventEmitter.emit(
    'complaint.status.updated',
    {
      complaintId: complaint.id,
      userId: complaint.user?.id,
      oldValue,
      newStatus,
    }
  );

  const message = `Complaint status updated from ${oldValue} to ${newStatus} by ${user.name}`;

  return { 
     complaint:{
      id: complaint.id,
      description: complaint.description,
      location: complaint.location,
      organization: complaint.organization?.name,
      type: complaint.type?.name}
      , message}; 
}

async requestAdditionalAttachments(
  complaintId: string,
  dto: RequestAttachmentsDto,
  user: User,
) {
  const complaint = await this.compRepo.findOne({
    where: { id: complaintId },
    relations: ['organization', 'user','assignedTo'],
  });

  if (!complaint) {
    throw new NotFoundException('Complaint not found');
  }

  // Only employee
  if (user.role !== UserRole.EMPLOYEE) {
    throw new ForbiddenException('Only employees can request attachments');
  }

  // Load user with organizations to ensure we have the latest data
  const userWithOrgs = await this.userRepo.findOne({
    where: { id: user.id },
    relations: ['organizations'],
  });

  if (!userWithOrgs) {
    throw new ForbiddenException('User not found');
  }

  // Check if employee belongs to the complaint's organization
  const belongsToOrg = userWithOrgs.organizations?.some(
    o => o.id === complaint.organization.id
  ) || false;

  if (!belongsToOrg) {
    throw new ForbiddenException('Not allowed for this organization');
  }

  // إذا لم يكن هناك موظف معين → أول موظف يتدخل يصبح المسؤول
  if (!complaint.assignedTo) {
    const employee = await this.userRepo.findOne({ where: { id: user.id, role: UserRole.EMPLOYEE} });
    if (!employee) throw new NotFoundException('Employee not found');
    complaint.assignedTo = employee;
    await this.compRepo.save(complaint);
  }
 // إذا الموظف ليس المسؤول → يمنع التغيير
  if (complaint.assignedTo.id !== user.id) {
    throw new ForbiddenException('You are not allowed to update this complaint,it is assignedTo anther employee');
  }

  // التحقق من حالة الشكوى (يجب أن تكون غير مغلقة)
  if (complaint.status === ComplaintStatus.RESOLVED || complaint.status === ComplaintStatus.REJECTED) {
    throw new BadRequestException('Cannot request attachments for closed complaints');
  }

    const message = `Employee ${user.name} requested additional attachments,the message: ${dto.message}`;

 this.eventEmitter.emit('complaint.attachment.requested', {
  complaintId: complaint.id,
  userId: complaint.user.id,
  message: 'Additional attachments have been requested for your complaint. Please upload them.',
});

  return {
     complaint:{
      id: complaint.id,
      description: complaint.description,
      },
      message};
}

async uploadAdditionalAttachments(
  complaintId: string,
  files: Express.Multer.File[],
  user: User,
) {
  if (!files || files.length === 0) {
    throw new BadRequestException('No files uploaded');
  }

  const complaint = await this.compRepo.findOne({
    where: { id: complaintId },
    relations: ['organization', 'user','assignedTo'],
  });

  if (!complaint) {
    throw new NotFoundException('Complaint not found');
  }
// التحقق من حالة الشكوى
  
if (![ComplaintStatus.PENDING, ComplaintStatus.IN_PROGRESS].includes(complaint.status)) {
    throw new BadRequestException('Can upload attachments only if complaint is pending or in progress');
  }
  // only complaint owner
  if (complaint.user.id !== user.id) {
    throw new ForbiddenException('You can upload attachments only for your complaint');
  }
const attachments = files.map(file =>
  this.attachmentRepo.create({
    complaint: complaint,
    filename: file.filename,
    filepath: file.path,
  }),
);

await this.attachmentRepo.save(attachments);
const message = `Employee ${user.name} uploaded ${files.length} attachments`;

this.eventEmitter.emit('complaint.attachment.uploaded', {
  complaintId: complaint.id,
  userId: complaint.assignedTo.id, // the employee responsible
  message: 'New attachments have been uploaded for the complaint.',
});

return {
complaint:{
      id: complaint.id,
      description: complaint.description,
      },    message  };
}

async addNoteToComplaint(
  complaintId: string,
  dto: CreateComplaintNoteDto,
  user: User,
) {
  const complaint = await this.compRepo.findOne({
    where: { id: complaintId },
    relations: ['organization'],
  });

  if (!complaint) {
    throw new NotFoundException('Complaint not found');
  }

  // Only employee
  if (user.role !== UserRole.EMPLOYEE) {
    throw new ForbiddenException('Only employees can add notes');
  }

  // Load user with organizations to ensure we have the latest data
  const userWithOrgs = await this.userRepo.findOne({
    where: { id: user.id },
    relations: ['organizations'],
  });

  if (!userWithOrgs) {
    throw new ForbiddenException('User not found');
  }

  // Check if complaint is closed (resolved or rejected)
  if (complaint.status === ComplaintStatus.RESOLVED || complaint.status === ComplaintStatus.REJECTED) {
    throw new BadRequestException('Cannot add notes to closed complaints');
  }

  // Check if employee belongs to the complaint's organization
  const belongsToOrg = userWithOrgs.organizations?.some(
    o => o.id === complaint.organization.id
  ) || false;

  if (!belongsToOrg) {
    throw new ForbiddenException('Not allowed for this organization');
  }

  const existingNote = await this.noteRepo.findOne({
  where: {
    complaint: { id: complaintId },
    employee: { id: user.id },
    note: dto.note,
  },
});

if (existingNote) {
  throw new BadRequestException(
    'You already added the same note to this complaint',
  );
}

  const note = this.noteRepo.create({
    note: dto.note,
    complaint,
    employee: user,
  });

  await this.noteRepo.save(note);
  const message = `Employee ${user.name} added note: "${dto.note}"`;
  return {
complaint:{
      id: complaint.id,
      description: complaint.description,
      },message };
}

async getAllNotesForAdmin(user: User) {

  const notes = await this.noteRepo.find({
    relations: ['complaint', 'employee'],
    order: { createdAt: 'DESC' },
  });

  return {
    total: notes.length,
    notes: notes.map(n => ({
      id: n.id,
      note: n.note,
      complaintId: n.complaint.id,
      employee: {
        id: n.employee.id,
        name: n.employee.name,
      },
      createdAt: n.createdAt,
    })),
  };
}

async findAllComplaints() {
  const complaints = await this.compRepo.createQueryBuilder('c')
    .leftJoinAndSelect('c.organization', 'org')
    .leftJoinAndSelect('c.type', 'type')
    .leftJoinAndSelect('c.user', 'user')
    .leftJoinAndSelect('c.assignedTo', 'assignedTo')
    .leftJoinAndSelect('c.attachments', 'attachments')
    .orderBy('c.createdAt', 'DESC')
    .getMany();

  return complaints.map(c => ({
    id: c.id,
    description: c.description,
    status: c.status,
    location: c.location,
    createdAt: c.createdAt,
    version: c.version,
    organization: c.organization ? {
      id: c.organization.id,
      name: c.organization.name,
    } : null,
    complaintType: c.type ? {
      id: c.type.id,
      name: c.type.name,
    } : null,
    user: c.user ? {
      id: c.user.id,
      name: c.user.name,
      email: c.user.email,
      phone: c.user.phone,
    } : null,
    assignedTo: c.assignedTo ? {
      id: c.assignedTo.id,
      name: c.assignedTo.name,
      email: c.assignedTo.email,
    } : null,
    attachments: c.attachments || [],
  }));
}

async findOneComplaint(id: string, user: User) {
  const complaint = await this.compRepo.findOne({
    where: { id },
    relations: ['organization', 'type', 'user', 'attachments', 'assignedTo'],
  });

  if (!complaint) {
    throw new NotFoundException('Complaint not found');
  }

  // --- Access Control Rules ---

  // ADMIN → allowed
  if (user.role === UserRole.ADMIN) {
    // allowed
  }
  // EMPLOYEE → only if complaint belongs to employee's organization
  else if (user.role === UserRole.EMPLOYEE) {
    const belongs = user.organizations?.some(
      (o) => o.id === complaint.organization.id,
    );

    if (!belongs) {
      throw new ForbiddenException('You are not allowed to view this complaint.');
    }
  }
  // USER → only if the complaint is his own
  else {
    if (complaint.user.id !== user.id) {
      throw new ForbiddenException('You can only view your own complaints.');
    }
  }
if (user.role === UserRole.USER) {
  return {
    id: complaint.id,
    description: complaint.description,
    status: complaint.status,
      version: complaint.version, 
    location: complaint.location,
    createdAt: complaint.createdAt,
    organizationName: complaint.organization.name,
    typeName: complaint.type.name,

    user: {
      id: complaint.user.id,
      name: complaint.user.name,
      email: complaint.user.email,
    },

    attachments: complaint.attachments?.map((a) => ({
      id: a.id,
      filename: a.filename,
      url: a.filepath            
    })) || [],
  };
}
  // --- Format the Response ---
  return {
    id: complaint.id,
    description: complaint.description,
    status: complaint.status,
    version: complaint.version, 
    location: complaint.location,
    createdAt: complaint.createdAt,
    
    organization: complaint.organization ? {
      id: complaint.organization.id,
      name: complaint.organization.name,
    } : null,
    
    complaintType: complaint.type ? {
      id: complaint.type.id,
      name: complaint.type.name,
    } : null,

    user: complaint.user ? {
      id: complaint.user.id,
      name: complaint.user.name,
      email: complaint.user.email,
      phone: complaint.user.phone,
    } : null,

    assignedTo: complaint.assignedTo ? {
      id: complaint.assignedTo.id,
      name: complaint.assignedTo.name,
      email: complaint.assignedTo.email,
    } : null,

    attachments: complaint.attachments?.map((a) => ({
      id: a.id,
      filename: a.filename,
      url: a.filepath,
      type: a.mimetype,
    })) || [],
  };
}

async findAllAssignedToEmployee(user: User) {
    const complaints = await this.compRepo.createQueryBuilder('c')
      .leftJoinAndSelect('c.organization', 'org')
      .leftJoinAndSelect('c.type', 'type')
      .leftJoinAndSelect('c.user', 'user')
      .leftJoinAndSelect('c.assignedTo', 'assigned')
      .leftJoinAndSelect('c.attachments', 'attachments')
      .where('assigned.id = :userId', { userId: user.id })
      .andWhere('c.status IN (:...statuses)', { statuses: [ComplaintStatus.PENDING, ComplaintStatus.IN_PROGRESS] })
      .orderBy('c.createdAt', 'DESC')
      .getMany();
      
    if (!complaints || complaints.length === 0) {
      return [];
    }

    return complaints.map(c => ({
      id: c.id,
      description: c.description,
      status: c.status,
      location: c.location,
      createdAt: c.createdAt,
      version: c.version,
      organization: c.organization ? {
        id: c.organization.id,
        name: c.organization.name,
      } : null,
      complaintType: c.type ? {
        id: c.type.id,
        name: c.type.name,
      } : null,
      user: c.user ? {
        id: c.user.id,
        name: c.user.name,
        email: c.user.email,
        phone: c.user.phone,
      } : null,
      assignedTo: c.assignedTo ? {
        id: c.assignedTo.id,
        name: c.assignedTo.name,
        email: c.assignedTo.email,
      } : null,
      attachments: c.attachments || [],
    }));
  }

}
