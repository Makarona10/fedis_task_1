import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Payload } from '../interfaces/payload.interface';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import { readFileSync } from 'fs';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: readFileSync(path.join(process.cwd(), 'keys/public.pem')),
      algorithms: ['RS256'],
    });
  }

  validate(payload: Payload) {
    return { id: payload.id, email: payload.email, role: payload.role };
  }
}
