import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @MinLength(6, { message: 'Password lama minimal 6 karakter' })
  @IsString()
  @IsNotEmpty()
  passwordLama: string;

  @MinLength(6, { message: 'Password baru minimal 6 karakter' })
  @IsString()
  @IsNotEmpty()
  passwordBaru: string;
}
