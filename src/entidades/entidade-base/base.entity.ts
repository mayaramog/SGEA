import { ApiProperty } from '@nestjs/swagger';
import {
  CreateDateColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export abstract class BaseEntity {
  @ApiProperty({ description: 'Identificador único' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({
    description: 'Data que a entidade foi criada',
    example: '2023-01-01T12:00:00Z',
    format: 'date-time',
  })
  @CreateDateColumn()
  dateCreated: Date;

  @ApiProperty({
    description: 'Data que a entidade foi modificada',
    example: '2023-01-02T12:00:00Z',
    format: 'date-time',
  })
  @UpdateDateColumn()
  lastUpdated: Date;
}