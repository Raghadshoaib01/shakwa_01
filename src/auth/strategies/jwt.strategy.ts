import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/user/entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
     @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'secret1234',
    });
      console.log('JwtStrategy loaded!');

  }

  async validate(payload: any) {
      console.log('JWT payload:', payload);

      const user = await this.userRepo.findOne({
      where: { id: payload.sub },
      relations: ['organizations'], // 👈 مهم جداً
    });

    console.log('JWT user loaded:', {
      id: user?.id,
      role: user?.role,
      organizationsCount: user?.organizations?.length,
      organizations: user?.organizations?.map(o => ({ id: o.id, name: o.name })),
    });

    return user; 
  }
 
}
