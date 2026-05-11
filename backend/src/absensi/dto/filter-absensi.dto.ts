// src/karyawan/dto/filter-karyawan.dto.ts
import { IsOptional, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class FilterAbsensiDto {
  @IsOptional()
  @Type(() => Number)
  @Min(1, { message: 'limit harus lebih besar dari 0' })
  @IsInt({ message: 'harus berupa integer' })
  limit: number = 25;

  @IsOptional()
  @Type(() => Number)
  @Min(1, { message: 'page harus lebih besar dari 0' })
  @IsInt({ message: 'harus berupa integer' })
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'employee_id harus berupa integer' })
  employee_id?: number;
}
