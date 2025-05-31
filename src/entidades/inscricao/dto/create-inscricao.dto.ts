import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';

export class CreateInscricaoDto {
  @ApiProperty({ description: 'ID do usuário que está se inscrevendo' })
  usuarioId: number;

  @ApiProperty({ description: 'ID do evento para inscrição' })
  eventoId: number;

  @ApiHideProperty()
  status: string;

  @ApiProperty({ description: 'ID da sessão para inscrição (opcional)', required: false })
  sessaoId?: number;

  dataInscricao?: Date;
}
