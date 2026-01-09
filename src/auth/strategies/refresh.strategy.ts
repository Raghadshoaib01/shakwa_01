import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { UserService } from 'src/user/user.service';

@Injectable()
export class RefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(private userService: UserService) {
    super({
      jwtFromRequest: (req) => {
        return req?.cookies?.Refresh; // أو أي طريقة تجيب الريفرش توكن من العميل
      },
      secretOrKey: process.env.JWT_REFRESH_SECRET || 'secret1234',
      ignoreExpiration: false,
    });
  }

  async validate(payload: any) {
    const user = await this.userService.findById(payload.sub);
    if (!user || user.refreshToken !== payload.refreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    return user; // سيصبح متاح في Request.user
  }
}
