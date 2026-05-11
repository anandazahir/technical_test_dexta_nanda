import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { KaryawanService } from '../karyawan/karyawan.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class AuthService {
  constructor(
    private karyawanService: KaryawanService,
    private jwtService: JwtService,
  ) {}

  // Login Service
  async login(email: string, pass: string) {
    const user = await this.karyawanService.findByEmail(email);

    if (user && (await bcrypt.compare(pass, user.password))) {
      const payload = { id: user.id, email: user.email, role: user.role };
      return {
        access_token: this.jwtService.sign(payload),
        role: user.role,
      };
    }
    throw new UnauthorizedException('Email atau password salah');
  }

  //Reset Password Service
  async resetPassword(userId: number, dto: ResetPasswordDto) {
    const karyawan = await this.karyawanService.findByIdWithPassword(userId);
    const isMatch = await bcrypt.compare(dto.passwordLama, karyawan.password);

    if (!isMatch) {
      throw new BadRequestException('Password lama salah!');
    }

    const hashedNewPassword = await bcrypt.hash(dto.passwordBaru, 10);

    return this.karyawanService.updatePassword(userId, hashedNewPassword);
  }

  async profile(userId: number) {
    return this.karyawanService.findByID(userId);
  }
}
