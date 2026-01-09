import { Controller, Post, Body, Param, Get, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { ComplaintTypeService } from './complaint-type.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserRole } from 'src/user/user-role.enum';
import { CreateComplaintTypeDto } from './create-complaintType.dto';

@Controller('complaint-types')
export class ComplaintTypeController {
  constructor(private readonly typeService: ComplaintTypeService) {}

  //  إضافة نوع شكوى لمؤسسة - Admin فقط
  //@UseGuards(JwtAuthGuard, RolesGuard)
  //@Roles(UserRole.ADMIN)
@Post('organization/:orgId')
@UseGuards(JwtAuthGuard,RolesGuard)
  @Roles(UserRole.ADMIN)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async createType(
    @Param('orgId') orgId: string,
    @Body() dto: CreateComplaintTypeDto
  ) {
    return this.typeService.createType(orgId, dto.name);
  }
  // 🟢 جلب كل أنواع المؤسسة - Admin & Employee
  //@UseGuards(JwtAuthGuard, RolesGuard)
  //@Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
  @Get('organization/:orgId')
  @UseGuards(JwtAuthGuard)
  getTypes(@Param('orgId') orgId: string) {
    return this.typeService.getTypesByOrganization(orgId);
  }
}
