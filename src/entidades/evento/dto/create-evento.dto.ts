import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  Min,
  IsUrl,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEventoDto {
  @ApiProperty({ description: 'Nome do evento' })
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty({ description: 'Data do evento', example: '2023-07-01T10:00:00Z' })
  @IsNotEmpty()
  @IsString()
  data: string;

  @ApiProperty({ description: 'Local do evento', example: 'São Paulo - SP', required: false })
  @IsOptional()
  @IsString()
  local: string;

  @ApiProperty({ description: 'Status do evento' })
  @IsString()
  @IsOptional()
  status: string;

  @ApiProperty({ description: 'Descrição do evento' })
  @IsString()
  @IsNotEmpty()
  descricao: string;

  @ApiProperty({ description: 'Link para mais informações', example: 'https://www.exemplo.com/evento', required: false })
  @IsOptional()
  @IsUrl()
  link?: string;

  @ApiProperty({ description: 'Capacidade máxima do evento', example: 100 })
  @IsInt()
  @Min(1)
  capacidadeMaxima: number;
}
