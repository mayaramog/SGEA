import { ApiProperty } from '@nestjs/swagger';

export class CreateCertificadoDto {
    @ApiProperty({ description: 'Código de validação do certificado', required: false })
    codigoValidacao?: string;

    @ApiProperty({ description: 'Nome do usuário' })
    nomeUsuario: string;

    @ApiProperty({ description: 'Nome do evento ou sessão' })
    nomeEventoSessao: string;

    @ApiProperty({ description: 'Data de emissão do certificado' })
    dataEmissao: Date;

    @ApiProperty({ description: 'ID do usuário' })
    usuarioId: number;

    @ApiProperty({ description: 'ID do evento' })
    eventoId: number;
}
