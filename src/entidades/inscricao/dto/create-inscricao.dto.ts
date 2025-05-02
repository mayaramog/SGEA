import { ApiProperty } from '@nestjs/swagger';

export class CreateInscricaoDto {
  @ApiProperty({ description: 'ID do usuário que está se inscrevendo' })
  usuarioId: number;

  @ApiProperty({ description: 'ID do evento para inscrição' })
  eventoId: number;

  @ApiProperty({ description: 'Status da inscrição', example: 'pendente' })
  status: string;

  dataInscricao?: Date;
}
