import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AbsensiController } from './absensi.controller';
import { AbsensiService } from './absensi.service';
import { Absensi } from './entities/absensi.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Absensi])],
  controllers: [AbsensiController],
  providers: [AbsensiService],
})
export class AbsensiModule {}
