import { Controller, Get, Post, Body, Param, Put, Delete, Patch } from '@nestjs/common';
import { CertificadoService } from './certificado.service';
import { CreateCertificadoDto } from './dto/create-certificado.dto';
import { UpdateCertificadoDto } from './dto/update-certificado.dto';
import { Certificado } from './certificado.entity';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiNoContentResponse, ApiBody, ApiConsumes } from '@nestjs/swagger';

@ApiTags('certificates')
@Controller('certificates')
export class CertificadoController {
    constructor(private readonly service: CertificadoService) {}

    @Post()
    @ApiOperation({ summary: 'Criar um certificado' })
    @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
    @ApiCreatedResponse({ type: Certificado })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                usuarioId: { type: 'number', example: 1 },
                eventoId: { type: 'number', example: 1 },
                sessaoId: { type: 'number', example: 1 },
                dataEmissao: { type: 'string', format: 'date-time', example: '2023-05-01T10:00:00Z' },
            },
            required: ['usuarioId', 'eventoId', 'sessaoId'],
        }
    })
    create(@Body() dto: CreateCertificadoDto): Promise<Certificado> {
        return this.service.create(dto);
    }

    @Get()
    @ApiOperation({ summary: 'Listar todos os certificados' })
    @ApiOkResponse({ type: [Certificado] })
    findAll(): Promise<Certificado[]> {
        return this.service.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Obter certificado por ID' })
    @ApiOkResponse({ type: Certificado })
    findOne(@Param('id') id: string): Promise<Certificado> {
        return this.service.findOne(+id);
    }

    @Patch(':id') // A implementação do certificado não foi finalizada para a primeira entrega
    @ApiOperation({ summary: 'Atualizar certificado por ID' })
    @ApiOkResponse({ type: Certificado })
    update(
        @Param('id') id: string,
        @Body() dto: UpdateCertificadoDto,
    ): Promise<Certificado> {
        return this.service.update(+id, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Remover certificado por ID' })
    @ApiNoContentResponse()
    remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(+id);
    }
}
