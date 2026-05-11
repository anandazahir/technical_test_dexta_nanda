import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Absensi } from './entities/absensi.entity';
import { CreateAbsensiDto } from './dto/create-absensi.dto';
import { Karyawan } from '../karyawan/entities/karyawan.entity';

@Injectable()
export class AbsensiService {
  constructor(
    @InjectRepository(Absensi)
    private absensiRepository: Repository<Absensi>,
  ) {}

  //Create Absensi
  async create(karyawanId: number, dto: CreateAbsensiDto, photoUrl: string) {
    const newAbsensi = this.absensiRepository.create({
      deskripsi: dto.description,
      url: photoUrl,
      karyawan: { id: karyawanId } as Karyawan,
      datetime: new Date().toISOString(),
    });

    const saved = await this.absensiRepository.save(newAbsensi);
    return this.findByID(saved.id);
  }

  //Get All Absensi
  async getAll(page: number = 1, limit: number = 25, employeeId?: number) {
    const query = this.absensiRepository
      .createQueryBuilder('absensi')
      .leftJoinAndSelect('absensi.karyawan', 'karyawan')
      .select([
        'absensi',
        'karyawan.id',
        'karyawan.name',
        'karyawan.email',
        'karyawan.role',
      ]);

    if (employeeId) {
      query.andWhere('karyawan.id = :id', { id: employeeId });
    }

    query.skip((page - 1) * limit).take(limit);
    query.orderBy('absensi.datetime', 'DESC');

    const [data, totalData] = await query.getManyAndCount();
    const totalPage = Math.ceil(totalData / limit);

    return { data, totalData, totalPage, currentData: data.length };
  }

  //Service Find By Employee
  async findByEmployee(
    karyawanId: number,
    page: number = 1,
    limit: number = 25,
  ) {
    const query = this.absensiRepository
      .createQueryBuilder('absensi')
      .leftJoinAndSelect('absensi.karyawan', 'karyawan')
      .select(['absensi', 'karyawan.id', 'karyawan.name'])
      .where('absensi.karyawan_id = :karyawanId', { karyawanId })
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('absensi.datetime', 'DESC');

    const [data, totalData] = await query.getManyAndCount();
    const totalPage = Math.ceil(totalData / limit);

    return { data, totalData, totalPage, currentData: data.length };
  }

  // 4. Service Find By ID
  async findByID(id: number) {
    const absensi = await this.absensiRepository.findOne({
      where: { id },
      relations: ['karyawan'],
      select: {
        karyawan: { id: true, name: true, email: true },
      },
    });

    if (!absensi) throw new NotFoundException(`ID ${id} not found`);
    return absensi;
  }
}
