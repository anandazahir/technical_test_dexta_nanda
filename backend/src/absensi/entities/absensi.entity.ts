import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Karyawan } from '../../karyawan/entities/karyawan.entity';

@Entity({ name: 'absensi' })
export class Absensi {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  datetime: Date;

  @Column({ type: 'varchar', length: 255 })
  url: string;

  @Column({ type: 'text' })
  deskripsi: string;

  @ManyToOne(() => Karyawan, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'karyawan_id' })
  karyawan: Karyawan;

  @CreateDateColumn()
  createdAt: Date;
}
