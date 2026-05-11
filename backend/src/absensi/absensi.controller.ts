import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { AbsensiService } from './absensi.service';
import { CreateAbsensiDto } from './dto/create-absensi.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ResponseUtil } from '../utils/response.util';
import { FileInterceptor } from '@nestjs/platform-express';
import { FilterAbsensiDto } from './dto/filter-absensi.dto';
import { diskStorage } from 'multer';
import { extname } from 'path';

@UseGuards(JwtAuthGuard)
@Controller('absensi')
export class AbsensiController {
  constructor(private readonly absensiService: AbsensiService) {}

  //Create Absensi with upload foto based on JWT Token
  @Post()
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: diskStorage({
        destination: './uploads/absensi', // Folder tempat foto disimpan
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        // Validasi hanya boleh gambar
        if (!file.originalname.match(/\.(jpg|jpeg|png)$/i)) {
          return cb(
            new BadRequestException('Only image files are allowed!'),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async create(
    @Request() req,
    @Body() dto: CreateAbsensiDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('Photo is required');
    // Buat URL lokal untuk foto tersebut
    const photoUrl = `/uploads/absensi/${file.filename}`;

    const result = await this.absensiService.create(req.user.id, dto, photoUrl);
    return ResponseUtil.successPostPut(result);
  }

  //Get All Absensi with Filter By Employee Name, Pagination, and Limit
  @Get()
  async getAll(@Request() req, @Query() query: FilterAbsensiDto) {
    let result;

    if (req.user.role === 'admin') {
      result = await this.absensiService.getAll(
        query.page,
        query.limit,
        query.employee_id,
      );
    } else {
      result = await this.absensiService.findByEmployee(
        req.user.id,
        query.page,
        query.limit,
      );
    }

    return ResponseUtil.successGetList(
      result.data,
      query.page,
      result.totalPage,
      result.currentData,
      result.totalData,
    );
  }

  //Get Absensi by ID
  @Get(':id')
  async findByID(@Request() req, @Param('id') id: string) {
    const absensi = await this.absensiService.findByID(Number(id));

    if (req.user.role === 'karyawan' && absensi.karyawan.id !== req.user.id) {
      throw new UnauthorizedException('unauthorized');
    }

    return ResponseUtil.successGetId(absensi);
  }
}
