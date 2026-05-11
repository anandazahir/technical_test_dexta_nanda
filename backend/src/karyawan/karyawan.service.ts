import {
  Injectable,
  NotFoundException,
  BadRequestException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Not } from 'typeorm';
import { Karyawan, Role } from './entities/karyawan.entity';
import { CreateKaryawanDto } from './dto/create-karyawan.dto';
import { UpdateKaryawanDto } from './dto/update-karyawan.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class KaryawanService implements OnModuleInit {
  constructor(
    @InjectRepository(Karyawan)
    private karyawanRepository: Repository<Karyawan>,
  ) {}

  /*Seeder One Admin User*/
  async onModuleInit() {
    await this.seedAdmin();
  }
  private async seedAdmin() {
    const adminEmail = process.env.SEEDER_ADMIN_EMAIL || '';
    const adminExists = await this.karyawanRepository.findOne({
      where: { role: Role.ADMIN },
    });

    const hashedPassword = await bcrypt.hash(
      process.env.SEEDER_ADMIN_PASSWORD || '',
      10,
    );

    if (!adminExists) {
      const defaultAdmin = this.karyawanRepository.create({
        name: process.env.SEEDER_ADMIN_NAME || 'Admin',
        email: adminEmail,
        password: hashedPassword,
        role: Role.ADMIN,
      });
      await this.karyawanRepository.save(defaultAdmin);
    }
  }

  async create(dto: CreateKaryawanDto) {
    const isExist = await this.karyawanRepository.findOne({
      where: [{ email: dto.email }, { name: dto.name }],
    });

    if (isExist) {
      // Cek bagian mana yang bentrok dengan database
      if (isExist.email === dto.email) {
        throw new BadRequestException('Email must unique');
      }

      if (isExist.name === dto.name) {
        throw new BadRequestException('Name must unique');
      }
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const newKaryawan = this.karyawanRepository.create({
      ...dto,
      password: hashedPassword,
    });

    const saved = await this.karyawanRepository.save(newKaryawan);
    const { password, ...result } = saved;
    return result;
  }

  // service
  async getAll(page: number = 1, limit: number = 25, name?: string) {
    if (limit <= 0) {
      throw new BadRequestException('limit harus lebih besar dari 0');
    }

    const whereCondition = name ? { name: Like(`%${name.trim()}%`) } : {};
    const [data, totalData] = await this.karyawanRepository.findAndCount({
      where: whereCondition,
      skip: (page - 1) * limit,
      take: limit,
      select: ['id', 'name', 'email', 'role', 'createdAt', 'updatedAt'],
    });
    const totalPage = totalData > 0 ? Math.ceil(totalData / limit) : 0;

    return { data, totalData, totalPage, currentData: data.length };
  }

  async findByID(id: number) {
    const karyawan = await this.karyawanRepository.findOne({
      where: { id },
      select: ['id', 'name', 'email', 'role', 'createdAt', 'updatedAt'],
    });
    if (!karyawan) throw new NotFoundException(`ID ${id} not found`);
    return karyawan;
  }

  async findByEmail(email: string) {
    const karyawan = await this.karyawanRepository.findOne({
      where: { email },
    });
    if (!karyawan) throw new NotFoundException(`Email ${email} not found`);
    return karyawan;
  }

  async update(id: number, updateData: UpdateKaryawanDto) {
    await this.findByID(id);

    const existingKaryawan = await this.karyawanRepository.findOne({
      where: [
        { email: updateData.email, id: Not(id) },

        { name: updateData.name, id: Not(id) },
      ],
    });

    if (existingKaryawan) {
      if (existingKaryawan.email === updateData.email) {
        throw new BadRequestException('Email must unique');
      }

      if (existingKaryawan.name === updateData.name) {
        throw new BadRequestException('Name must unique');
      }
    }

    await this.karyawanRepository.update(id, updateData);

    return this.findByID(id);
  }

  async delete(id: number) {
    const karyawan = await this.findByID(id);
    await this.karyawanRepository.remove(karyawan);
    return true;
  }

  async findByIdWithPassword(id: number) {
    const karyawan = await this.karyawanRepository.findOne({
      where: { id },
    });
    if (!karyawan) throw new NotFoundException(`ID ${id} not found`);
    return karyawan;
  }

  async updatePassword(id: number, newPasswordHashed: string) {
    const karyawan = await this.findByID(id);

    await this.karyawanRepository.update(id, { password: newPasswordHashed });

    return this.findByID(id);
  }
}
