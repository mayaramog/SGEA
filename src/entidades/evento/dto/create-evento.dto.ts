import { ApiProperty } from '@nestjs/swagger';
import { EventoStatus } from '../evento.status.enum';

export class CreateEventoDto {
  @ApiProperty({ description: 'Nome do evento' })
  nome: string;

  @ApiProperty({ description: 'Data de início', example: '2023-07-01T10:00:00Z' })
  dataInicio: string;

  @ApiProperty({ description: 'Data de término', example: '2023-07-01T18:00:00Z' })
  dataFim: string;

  @ApiProperty({ description: 'Local do evento', example:'São Paulo - SP' ,required: false})
  local: string;

  @ApiProperty({ description: 'Status do evento' })
  status: string;

  @ApiProperty({ description: 'Descrição do evento' })
  descricao: string;

  @ApiProperty({ description: 'Link para mais informações', example: 'https://www.exemplo.com/evento', required: false })
  link?: string;

  @ApiProperty({ description: 'Capacidade máxima do evento', example: 100 })
  capacidadeMaxima: number;
}