import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MinLength,
} from 'class-validator';
import { Role } from '../entities/karyawan.entity';

export class CreateKaryawanDto {
  @IsString()
  @IsNotEmpty({ message: "Name can't be null" })
  name: string;

  @IsEmail({}, { message: 'Invalid email format' })
  @IsNotEmpty({ message: "Email can't be null" })
  email: string;

  @MinLength(6, { message: 'Password minimal 6 character' })
  @IsNotEmpty({ message: "Password can't be null" })
  password: string;

  @IsEnum(Role, { message: "Role must be 'admin' or 'karyawan'" })
  @IsNotEmpty({ message: "Role can't be null" })
  role: Role;
}
