import { IsNotEmpty, IsString } from 'class-validator';

export class CreateAbsensiDto {
  @IsNotEmpty({ message: "Deskripsi can't be null" })
  @IsString()
  description: string;
}
