import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsInt,
  Min,
  IsBoolean,
} from 'class-validator';

export class CreateMinicursoDto {
  @ApiProperty({ example: 'Introdução ao TS' })
  @IsString()
  @IsNotEmpty()
  titulo: string;

  @ApiProperty({ example: 'Minicurso básico sobre Typescript' })
  @IsOptional()
  @IsString()
  descricao?: string;

  @ApiProperty({ example: 60, description: 'Duração em minutos' })
  @IsOptional()
  @IsInt()
  @Min(1)
  duracao?: number;

  @ApiProperty({
    example: '2023-05-10T11:00:00Z',
    format: 'date-time',
    description: 'Data e hora de início do minicurso',
  })
  @IsDateString()
  dataHora: string;

  @ApiProperty({ example: 30, description: 'Capacidade máxima de participantes' })
  @IsInt()
  @Min(1)
  capacidadeMaxima: number;

  @ApiProperty({ example: 1, description: 'ID do palestrante' })
  @IsOptional()
  @IsInt()
  speakerId: number;

  @ApiProperty({
    example: true,
    default: true,
    description: 'Se a inscrição deve ser automática',
  })
  @IsBoolean()
  @IsOptional()
  inscricaoAutomatica: boolean;
}
