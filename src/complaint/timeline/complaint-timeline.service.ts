import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ComplaintTimeline } from "../timeline/complaint-timeline.entity";
import { Repository } from "typeorm";
import { Complaint } from "../entities/complaint.entity";
import { User } from "src/user/entities/user.entity";
import { UserRole } from "src/user/user-role.enum";

@Injectable()
export class ComplaintTimelineService {
  constructor(
     @InjectRepository(Complaint)
  private complaintRepo: Repository<Complaint>,
    @InjectRepository(ComplaintTimeline)
  private timelineRepo: Repository<ComplaintTimeline>,
    @InjectRepository(User)
  private userRepo: Repository<User>,
  ) {}

 async log(data: { complaint: Complaint; action: string; user: User; message: string }) {
  if (!data.message) {
    throw new Error('Timeline message is required');
  }

  const record = this.timelineRepo.create({
    complaint: data.complaint,
    action: data.action,
    performedBy: data.user,
    message: data.message,  // must pass a string here
  });
    await this.timelineRepo.save(record);
  }
  async getAllTimelines() {
    const records = await this.timelineRepo.find({
      relations: ['complaint', 'performedBy'],
      order: { createdAt: 'DESC' },
    });

    return {
      total: records.length,
      data: records.map(r => ({
        id: r.id,
        action: r.action,
        message: r.message,
        complaintId: r.complaint.id,
        complaintDescription: r.complaint.description,
        performedBy: {
          name: r.performedBy.name,
          role: r.performedBy.role,
        },
        createdAt: r.createdAt,
      })),
    };
  }

async getTimelineForComplaint(
  complaintId: string,
  user: User,
) {
  const complaint = await this.complaintRepo.findOne({
    where: { id: complaintId },
    relations: ['organization', 'user', 'assignedTo'],
  });

  if (!complaint) {
    throw new NotFoundException('Complaint not found');
  }

  // --- Access Control Rules ---
  // ADMIN → allowed
  if (user.role === UserRole.ADMIN) {
    // allowed
  }
  // EMPLOYEE → only if complaint belongs to employee's organization OR assigned to them
  else if (user.role === UserRole.EMPLOYEE) {
    // Load user with organizations to ensure we have the latest data
    const userWithOrgs = await this.userRepo.findOne({
      where: { id: user.id },
      relations: ['organizations'],
    });

    if (!userWithOrgs) {
      throw new ForbiddenException('User not found');
    }

    console.log('[Timeline] User organizations:', userWithOrgs.organizations?.map(o => ({ id: o.id, name: o.name })));
    console.log('[Timeline] Complaint organization:', complaint.organization?.id);
    console.log('[Timeline] Complaint assigned to:', complaint.assignedTo?.id);

    // Check if employee belongs to the complaint's organization
    const belongsToOrg = userWithOrgs.organizations?.some(
      (o) => o.id === complaint.organization.id,
    ) || false;

    // Check if complaint is assigned to this employee
    const isAssignedToMe = complaint.assignedTo?.id === user.id;

    console.log('[Timeline] Belongs to org?', belongsToOrg);
    console.log('[Timeline] Assigned to me?', isAssignedToMe);

    if (!belongsToOrg && !isAssignedToMe) {
      throw new ForbiddenException('You are not allowed to view this complaint timeline.');
    }
  }
  // USER → only if the complaint is his own
  else {
    if (complaint.user.id !== user.id) {
      throw new ForbiddenException('You can only view your own complaint timeline.');
    }
  }

  const timeline = await this.timelineRepo.find({
    where: { complaint: { id: complaintId } },
    relations: ['performedBy'],
    order: { createdAt: 'ASC' },
  });

  return timeline.map(t => ({
    id: t.id,
    action: t.action,
    message: t.message,
    performedBy: {
      id: t.performedBy.id,
      name: t.performedBy.name,
      role: t.performedBy.role,
    },
    createdAt: t.createdAt,
  }));
}

}

