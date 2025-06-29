import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, IsDate, IsPositive } from 'class-validator';
export class CreateInscricaoDto {
  @ApiProperty({ description: 'ID do usuário que está se inscrevendo' })
  @IsInt()
  @IsPositive()
  usuarioId: number;

  @ApiProperty({ description: 'ID do evento para inscrição' })
  @IsInt()
  @IsPositive()
  eventoId: number;

  @ApiHideProperty()
  @IsOptional()
  status?: string;

  @ApiProperty({ description: 'ID da sessão para inscrição (opcional)', required: false })
  @IsOptional()
  @IsInt()
  sessaoId?: number;

  @IsOptional()
  @IsDate()
  dataInscricao?: Date;
}
