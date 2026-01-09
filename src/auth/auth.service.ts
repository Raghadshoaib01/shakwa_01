import { BadRequestException, Injectable,Logger, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from 'src/user/user.service';
import { OtpService } from 'src/otp/otp.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/user/entities/user.entity';
import { HttpException, HttpStatus } from '@nestjs/common';

import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);
  constructor(
     @InjectRepository(User)
  private userRepo: Repository<User>,

    private jwtService: JwtService,
    private userService: UserService,
    private otpService: OtpService,
    
  ) {}
  
  async signup(dto: SignupDto) {
  //   const user = await this.userService.createUser(dto);
  // console.log('Created user:', user);
const user = await this.userService.createUser({
    ...dto,
    deviceToken: dto.deviceToken ?? null, // ✅ اختياري
  });

    const otp = await this.otpService.generateOtp(dto.email);
  console.log('Generated OTP:', otp);
    return {
      message: 'User created. OTP sent.',
    //  otp, 
    };
  }

  
async verifyOtp(email: string, code: string) {
  // 1 Verify the OTP
  const valid = await this.otpService.verifyOtp(email, code);
  if (valid === 'expired') throw new UnauthorizedException('OTP expired');
  if (!valid) throw new UnauthorizedException('Invalid OTP');

  // 2 Get the user by email WITH organizations
  let user = await this.userRepo.findOne({
    where: { email },
    relations: ['organizations'],
  });

  if (!user) throw new UnauthorizedException('User not found');

  // 3 Mark user as verified if not already
  if (!user.isVerified) {
    user.isVerified = true;
    await this.userRepo.save(user);
  }

  // 4 Delete OTP after usage
  await this.otpService.deleteOtp(email);

  // 5 Create payload for access token
  const payload = { sub: user.id, email: user.email, role: user.role };
  const accessToken = this.jwtService.sign(payload, { expiresIn: '4d' });

  // 6 Create refresh token and save it in DB
  const refreshToken = this.jwtService.sign({ sub: user.id }, { expiresIn: '7d' });
  await this.userRepo.update(user.id, { refreshToken });
  user.refreshToken = refreshToken; // <-- update the local object

  // 7 Return tokens and user info (including organizations for employees)
  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isVerified: user.isVerified,
      isActive: user.isActive,
      organizations: user.organizations || [],
    }
  };
}

  async login(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role };

    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }

async loginWithCredentials(dto: LoginDto) {
  const user = await this.userService.findByEmail(dto.email);
  if (!user) {
    throw new UnauthorizedException('Invalid credentials');
  }
   if (!user.isActive) {
  throw new UnauthorizedException('User account is deactivated');
}
  const isMatch = await bcrypt.compare(dto.password, user.password);
  if (!isMatch) {
    throw new UnauthorizedException('Invalid credentials');
  }
  if (dto.deviceToken && dto.deviceToken !== user.deviceToken) {
    user.deviceToken = dto.deviceToken;
    await this.userService.save(user);
  }
  const canSend = await this.otpService.canSendOtp(dto.email);
  if (!canSend) {
    throw new BadRequestException(
      'You can request a new OTP only after 30 seconds.'
    );
  }
  const otp = await this.otpService.generateOtp(dto.email);
  console.log(otp);
  return { message: 'OTP sent',
    //otp
   };
}


async loginWithCredentials2(dto: LoginDto) {
  const user = await this.userService.findByEmail(dto.email);
  if (!user) {
    throw new UnauthorizedException('Invalid credentials');
  }

  if (!user.isActive) {
    throw new UnauthorizedException('User account is deactivated');
  }

  const isMatch = await bcrypt.compare(dto.password, user.password);
  if (!isMatch) {
    throw new UnauthorizedException('Invalid credentials');
  }

  // تحديث deviceToken إن وجد
  if (dto.deviceToken && dto.deviceToken !== user.deviceToken) {
    user.deviceToken = dto.deviceToken;
    await this.userService.save(user);
  }

  /* =========================
     CASE 1: USER VERIFIED
     ========================= */
  if (user.isVerified) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: '4d',
    });

    const refreshToken = this.jwtService.sign(
      { sub: user.id },
      { expiresIn: '7d' },
    );

    await this.userRepo.update(user.id, { refreshToken });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        isActive: user.isActive,
      },
    };
  }

  /* =========================
     CASE 2: USER NOT VERIFIED
     ========================= */
  const canSend = await this.otpService.canSendOtp(dto.email);
  if (!canSend) {
    throw new BadRequestException(
      'You can request a new OTP only after 30 seconds.',
    );
  }

  const otp = await this.otpService.generateOtp(dto.email);
  console.log(otp);

  return {
    message: 'OTP sent',
    isVerified: false,
  };
}

async refreshToken(refreshToken: string) {
  try {
    // Verify the refresh token using the refresh secret
    const payload: any = this.jwtService.verify(refreshToken, {
      secret: process.env.JWT_REFRESH_SECRET || 'secret1234',
      
    });

    // Find the user in the database using the ID from the token
    const user = await this.userService.findById(payload.sub);
    if (!user.isActive) {
  throw new UnauthorizedException('Account disabled');
}

    // Check if user exists and the token matches what is stored in DB
    if (!user || user.refreshToken !== refreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Create a new access token (short-lived)
    const newAccessToken = this.jwtService.sign(
      { sub: user.id, email: user.email, role: user.role },
    );

    // Create a new refresh token (long-lived)
    const newRefreshToken = this.jwtService.sign(
      { sub: user.id },
      { secret: process.env.JWT_REFRESH_SECRET || 'secret1234', expiresIn: '7d' },
    );

    // Update the user's refresh token in the database
    user.refreshToken = newRefreshToken;
    // await this.userService.updateUser(user.id, { refreshToken: newRefreshToken });
    await this.userRepo.update(user.id, { refreshToken: newRefreshToken }); 
    // Return the new tokens to the client
    return { access_token: newAccessToken, refresh_token: newRefreshToken };
  } catch (err) {
    // Catch any error (invalid token, expired, etc.) and throw 401
    throw new UnauthorizedException('Invalid refresh token');
  }
}

async resendOtp(email: string) {
  // 1) احضر المستخدم
  const user = await this.userService.findByEmail(email);
  if (!user) throw new NotFoundException('User not found');
  
  if (!user.isActive) {
    throw new UnauthorizedException('Account disabled');
  }

  const canSend = await this.otpService.canSendOtp(email);
  if (!canSend) {
throw new HttpException('Too many OTP requests, try again later', HttpStatus.TOO_MANY_REQUESTS);
  }

  // 4) إنشاء كود جديد وإرساله
  const code = await this.otpService.generateOtp(email);
  console.log(code);
  return { message: 'OTP resent successfully',  
    //  otp: code
    };
}

async logout(userId: string) {
  const user = await this.userRepo.findOne({ where: { id: userId } });
  if (!user) throw new NotFoundException('User not found');
  user.refreshToken = null; 
  await this.userRepo.save(user);
return { message: 'Logged out successfully'};
}

async logout2(userId: string) {
  const user = await this.userRepo.findOne({ where: { id: userId } });
  if (!user) throw new NotFoundException('User not found');
  //user.isVerified =false;
  user.refreshToken = null; 
  await this.userRepo.save(user);
return { message: 'Logged out successfully'};
}
}