import { Body, Controller, Get, Post,UseGuards } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserRole } from 'src/user/user-role.enum';

@Controller('organizations')
export class OrganizationController {
  constructor(private readonly orgService: OrganizationService) {}

  @Post()
  @UseGuards(JwtAuthGuard,RolesGuard)
  @Roles(UserRole.ADMIN)
create(@Body() dto: CreateOrganizationDto) {
  return this.orgService.create(dto);
}


  @Get()
  @UseGuards(JwtAuthGuard)
  findAll() {
    return this.orgService.findAll();
  }
}
