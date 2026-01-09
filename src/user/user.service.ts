import { NotFoundException, ConflictException, Injectable,forwardRef,Inject, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import * as bcrypt from 'bcrypt';
import { UserRole } from './user-role.enum';
import { OrganizationService } from 'src/organization/organization.service';
import { Organization } from 'src/organization/entities/organization.entity';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @Inject(forwardRef(() => OrganizationService))
    private readonly organizationService: OrganizationService,
  ) {}

  async  createUser(
    createUserDto: CreateUserDto,
    role: UserRole = UserRole.USER,
  ) {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const newUser = this.userRepo.create({
      ...createUserDto,
      password: hashedPassword,
      role,
    });

    try {
      return await this.userRepo.save(newUser);
    } catch (error: any) {
      // اعتراض أي duplicate entry
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Email already exists');
      }
      throw error; // أي خطأ آخر
    }
  }

  findByEmail(email: string) {
    return this.userRepo.findOne({ where: { email } });
  }
 
  async findById(id: string) {
      const user = await this.userRepo.findOne({ where: { id } });
if (!user) {
    throw new NotFoundException('User not found');
  }
  return user; 
 }

  async verifyUser(id: string) {
  const user = await this.userRepo.findOne({ where: { id } });
  if (!user) throw new NotFoundException('User not found');

  user.isVerified = true;
  return await this.userRepo.save(user); // يحفظ ويعيد الـ entity
}


 async createEmployee(dto: CreateEmployeeDto) {
  // 1) التحقق إنو المنظمة موجودة
  const organization = await this.organizationService.findById(dto.organizationId);
  if (!organization) {
    throw new NotFoundException('Organization not found');
  }

  const user = await this.createUser(dto, UserRole.EMPLOYEE);

  // 2) إضافة المستخدم إلى المنظمة
  await this.organizationService.addUserToOrganization(
    user.id,
    dto.organizationId,
  );

  return user;
}

async getAllEmployees() {
  return this.userRepo.find({
    where: { role: UserRole.EMPLOYEE },
    relations: ['organizations'],
  });
}

async getEmployeesByOrganization(orgId: string) {
  return this.userRepo
    .createQueryBuilder('user')
    .leftJoin('user.organizations', 'organization')
    .where('organization.id = :orgId', { orgId })
    .getMany();
}

async updateUser(id: string, dto: UpdateUserDto) {

  const user = await this.userRepo.findOne({ where: { id } });
  if (!user) {
    throw new NotFoundException('User not found');
  }
if (user.role !== UserRole.EMPLOYEE) {
    throw new BadRequestException('Only employees can be updated with this endpoint');
  }
  const org = await this.organizationService.findById(dto.organizationId);
  if (!org) {
    throw new NotFoundException('Organization not found');
  }

  user.name = dto.name;
  user.email = dto.email;
  user.phone = dto.phone;
  user.organizations = [org]; // إذا كان المستخدم مرتبط بمنظمة واحدة

  await this.userRepo.save(user);

  return user;
}

async save(user: User) {
    return this.userRepo.save(user);
  }
}
