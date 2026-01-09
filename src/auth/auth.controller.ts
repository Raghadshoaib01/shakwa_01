import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { OtpVerifyDto } from './dto/otp-verify.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  
  @Post('signup')
  signup(@Body() dto: SignupDto) {
    return this.authService.signup(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.loginWithCredentials(dto);
  }
@Post('login2')
  login2(@Body() dto: LoginDto) {
    return this.authService.loginWithCredentials2(dto);
  }
  
  @Post('verify-otp')
  verifyOtp(@Body() dto: OtpVerifyDto) {
    return this.authService.verifyOtp(dto.email, dto.code);
  }
@Post('resend-otp')
async resendOtp(@Body('email') email: string) {
  return this.authService.resendOtp(email);
}

@Post('logout')
@UseGuards(JwtAuthGuard)
logout(@Req() req) {
  return this.authService.logout(req.user.id);
}


@Post('logout2')
@UseGuards(JwtAuthGuard)
logout2(@Req() req) {
  return this.authService.logout2(req.user.id);
}

@Post('refresh-token')
 refreshToken(@Body() dto: RefreshTokenDto) {
  // ننادي الـ service
  return this.authService.refreshToken(dto.refreshToken);
}


}
