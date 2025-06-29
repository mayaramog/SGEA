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

export class CreatePalestraDto {
  @ApiProperty({ example: 'Patterns em Node' })
  @IsString()
  @IsNotEmpty()
  titulo: string;

  @ApiProperty({
    example: 'Design patterns aplicados em backend.',
    required: false,
  })
  @IsOptional()
  @IsString()
  descricao?: string;

  @ApiProperty({
    example: 2,
    description: 'Duração da palestra em horas',
  })
  @IsInt()
  @Min(1)
  duracao: number;

  @ApiProperty({
    example: '2023-05-10T11:00:00Z',
    format: 'date-time',
    description: 'Data e hora da palestra',
  })
  @IsDateString()
  dataHora: string;

  @ApiProperty({ example: 1, description: 'ID do palestrante' })
  @IsOptional()
  @IsInt()
  speakerId: number;

  @ApiProperty({
    example: true,
    default: true,
    nullable: false,
    description: 'Se a inscrição é automática',
  })
  @IsBoolean()
  @IsOptional()
  inscricaoAutomatica: boolean;
}
