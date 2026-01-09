import { Controller,Get, Post, Body, Param, UseGuards, Patch } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { UserRole } from './user-role.enum';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { AuthModule } from 'src/auth/auth.module';
import { UpdateUserDto } from './dto/update-user.dto';
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('admin') // لإنشاء Admin (يمكن استخدام seed)
  async createAdmin(@Body() dto: CreateUserDto) {
    return this.userService.createUser(dto, UserRole.ADMIN);
  }

  @Post('employee')
  @UseGuards(JwtAuthGuard,RolesGuard)
  @Roles(UserRole.ADMIN)
  createEmployee(@Body() dto: CreateEmployeeDto) {
    return this.userService.createEmployee(dto);
  }

@Get()
@UseGuards(JwtAuthGuard,RolesGuard)
@Roles(UserRole.ADMIN)
async getAllEmployees() {
  return this.userService.getAllEmployees();
}

@UseGuards(JwtAuthGuard,RolesGuard)
@Roles(UserRole.ADMIN)
@Get('organization/:id')
async getEmployeesByOrganization(@Param('id') orgId: string) {
  return this.userService.getEmployeesByOrganization(orgId);
}

@UseGuards(JwtAuthGuard,RolesGuard)
@Roles(UserRole.ADMIN)
@Get(':id')
async findUser(@Param('id') id: string) {
  return this.userService.findById(id);
}
@UseGuards(JwtAuthGuard,RolesGuard)
@Roles(UserRole.ADMIN)
@Patch(':id')
   async updateUser(
    @Param('id') id: string,
    @Body() data: UpdateUserDto,
  ) {
    return this.userService.updateUser(id, data);
  }

}
