import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ComplaintType } from './complaint-type.entity';
import { Organization } from 'src/organization/entities/organization.entity';

@Injectable()
export class ComplaintTypeService {
  constructor(
    @InjectRepository(ComplaintType)
    private readonly typeRepo: Repository<ComplaintType>,

    @InjectRepository(Organization)
    private readonly orgRepo: Repository<Organization>,
  ) {}

  // إضافة نوع شكوى جديد لمؤسسة
  async createType(organizationId: string, name: string) {
  // 1️⃣ جلب المؤسسة أولاً للتأكد من وجودها
  const org = await this.orgRepo.findOne({ where: { id: organizationId } });
  if (!org) throw new NotFoundException('Organization not found');

  // 2️⃣ إنشاء النوع وربطه بالمؤسسة
  const type = this.typeRepo.create({ name, organization: org });

  // 3️⃣ حفظ النوع في قاعدة البيانات
  const savedType = await this.typeRepo.save(type);

  // 3) جلب كل الأنواع التابعة للمنظمة
  const allTypes = await this.typeRepo.find({
    where: { organization: { id: organizationId } },
  });
  // 4️⃣ جلب النوع مرة أخرى مع المنظمة (relation) لتضمين بيانات المنظمة كاملة
  // return this.typeRepo.findOne({
  //   where: { id: savedType.id },
  //   relations: ['organization'], // هذا يضمن أن المنظمة موجودة في الرد
  // });
   return {
    createdType: {
      id: savedType.id,
      name: savedType.name,
      active: savedType.active,
    },
    organization: {
      id: org.id,
      name: org.name,
    },
    allComplaintTypes: allTypes.map(t => ({
      id: t.id,
      name: t.name,
      active: t.active,
    })),
  };
}


  // جلب كل الأنواع لمؤسسة معينة
  async getTypesByOrganization(organizationId: string) {
    const org = await this.orgRepo.findOne({ where: { id: organizationId } });
    if (!org) throw new NotFoundException('Organization not found');

    return this.typeRepo.find({
      where: { organization: { id: organizationId } },
    });
  }
}
