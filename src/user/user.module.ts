import { Module,forwardRef } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { OrganizationModule } from 'src/organization/organization.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
 imports: [TypeOrmModule.forFeature([User,]),
  forwardRef(() => AuthModule),
forwardRef(() => OrganizationModule),
// 
],
  controllers: [UserController],
  providers: [UserService,],
  exports: [UserService],
})
export class UserModule {}
