import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  UnauthorizedException,
  BadRequestException,
  HttpCode,
} from '@nestjs/common';
import { KaryawanService } from './karyawan.service';
import { CreateKaryawanDto } from './dto/create-karyawan.dto';
import { UpdateKaryawanDto } from './dto/update-karyawan.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ResponseUtil } from '../utils/response.util';
import { FilterKaryawanDto } from './dto/filter-karyawan.dto';

@UseGuards(JwtAuthGuard)
@Controller('karyawan')
export class KaryawanController {
  constructor(private readonly karyawanService: KaryawanService) {}

  //Create Karyawan
  @Post()
  async create(@Request() req, @Body() dto: CreateKaryawanDto) {
    if (req.user.role !== 'admin')
      throw new UnauthorizedException('unauthorized');
    const result = await this.karyawanService.create(dto);
    return ResponseUtil.successPostPut(result, false);
  }

  //Get All Karyawan
  @Get()
  async getAll(@Request() req, @Query() query: FilterKaryawanDto) {
    if (req.user.role !== 'admin') {
      throw new UnauthorizedException('unauthorized');
    }
    const { data, totalData, totalPage, currentData } =
      await this.karyawanService.getAll(query.page, query.limit, query.name);

    return ResponseUtil.successGetList(
      data,
      query.page,
      totalPage,
      currentData,
      totalData,
    );
  }

  //Get Karyawan by ID
  @Get(':id')
  async findByID(@Request() req, @Param('id') id: string) {
    if (req.user.role !== 'admin')
      throw new UnauthorizedException('unauthorized');
    if (isNaN(Number(id))) {
      throw new BadRequestException('id harus berupa integer');
    }
    const result = await this.karyawanService.findByID(Number(id));
    return ResponseUtil.successGetId(result);
  }

  //Update Karyawan
  @Put(':id')
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() dto: UpdateKaryawanDto,
  ) {
    if (req.user.role !== 'admin')
      throw new UnauthorizedException('unauthorized');
    if (isNaN(Number(id))) {
      throw new BadRequestException('id harus berupa integer');
    }
    const result = await this.karyawanService.update(Number(id), dto);
    return ResponseUtil.successPostPut(result, true);
  }

  // Hanya ADMIN yang bisa Delete
  @Delete(':id')
  @HttpCode(204)
  async delete(@Request() req, @Param('id') id: string) {
    if (req.user.role !== 'admin')
      throw new UnauthorizedException('unauthorized');
    if (isNaN(Number(id))) {
      throw new BadRequestException('id harus berupa integer');
    }
    await this.karyawanService.delete(Number(id));
    return ResponseUtil.successDelete();
  }
}
