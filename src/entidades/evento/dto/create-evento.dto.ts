import { ApiProperty } from '@nestjs/swagger';

export class CreateEventoDto {
  @ApiProperty({ description: 'Nome do evento' })
  nome: string;

  @ApiProperty({ description: 'Data de início', example: '2023-07-01T10:00:00Z' })
  dataInicio: string;

  @ApiProperty({ description: 'Data de término', example: '2023-07-01T18:00:00Z' })
  dataFim: string;

  @ApiProperty({ description: 'Local do evento' })
  local: string;

  descricao: string;
  data: Date;
  link?: string;
  capacidadeMaxima: number;
}
