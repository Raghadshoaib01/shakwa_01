// src/organization/organization.service.ts
import { BadRequestException, Injectable,NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from './entities/organization.entity';
import { User } from '../user/entities/user.entity';
import { ComplaintType } from 'src/complaint-type/complaint-type.entity';
import { UserRole } from 'src/user/user-role.enum';

@Injectable()
export class OrganizationService {
  constructor(
    @InjectRepository(Organization)
    private orgRepo: Repository<Organization>,
    @InjectRepository(User)    // 👈 أضفنا هذا
    private userRepo: Repository<User>,
    @InjectRepository(ComplaintType)
    private typeRepo: Repository<ComplaintType>,
  ) {}

async create(data: { name: string; complaintTypes: string[] }) {
  const { name, complaintTypes } = data;

  // 1) منع إضافة منظمة باسم مكرر
  const exists = await this.orgRepo.findOne({ where: { name } });
  if (exists) {
    throw new BadRequestException('Organization name already exists');
  }

  // 2) إنشاء المنظمة
  const org = this.orgRepo.create({ name });
  const savedOrg = await this.orgRepo.save(org);

  // 3) التأكد من وجود complaintTypes وعدم السماح بمصفوفة فارغة
  if (!complaintTypes || complaintTypes.length === 0) {
    throw new BadRequestException(
      'At least one complaint type is required for a new organization',
    );
  }

  // 4) فلترة الأنواع لإزالة التكرار داخل نفس الطلب
  const uniqueTypes = [...new Set(complaintTypes)];

  // 5) إنشاء وإرفاق complaint types
  const typesEntities = uniqueTypes.map((typeName) =>
    this.typeRepo.create({
      name: typeName.toLowerCase(), // توحيد صيغة الاسم
      organization: savedOrg,
    }),
  );

  await this.typeRepo.save(typesEntities);

  // 6) إعادة المنظمة مع الأنواع
  return {
 id: savedOrg.id,
  name: savedOrg.name,
complaintTypes: typesEntities.map((t) => ({
    id: t.id,
    name: t.name,
    active: t.active,
  })),  };
}

  async findAll() {
    return this.orgRepo.find();
  }

  async getUsersByOrganization(orgId: string) {
    const org = await this.orgRepo.findOne({
      where: { id: orgId },
      relations: ['users'],
    });
    return org?.users || [];
  }

  async addUserToOrganization(userId: string, organizationId: string) {
  const user = await this.userRepo.findOne({ 
    where: { id: userId },
    relations: ['organizations'],
  });
  if (!user) throw new NotFoundException('User not found');

   // شرط: إضافة المنظمة فقط إذا كان الموظف
  if (user.role !== UserRole.EMPLOYEE) {
    throw new BadRequestException('Only employees can be assigned to an organization');
  }
  const organization = await this.orgRepo.findOne({ where: { id: organizationId } });
  if (!organization) throw new NotFoundException('Organization not found');

  if (!user.organizations) user.organizations = [];
  user.organizations.push(organization);

  return this.userRepo.save(user);
}


  // إزالة موظف من منظمة
  async removeUserFromOrganization(user: User, organization: Organization) {
    user.organizations = user.organizations.filter(
      (org) => org.id !== organization.id,
    );
    return this.orgRepo.manager.save(user);
  }

  async findById(id: string) {
  return this.orgRepo.findOne({ where: { id } });
}

}
