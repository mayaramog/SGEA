import { Controller, Get, Post, Body, Param, Patch, Res } from '@nestjs/common';
import { Response } from 'express';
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

    /*

    !!!!!!!!!!!!!!!!Não sei como ficariam os endpoints para visualizar o certificado, será que tem que baixar?
    Creio que a pessoa só precise revogar, air não sei!!!!!!!!!!!!!!!!!

    @Post('emitir/:eventoId')
    @ApiOperation({ summary: 'Emitir certificados para todos os participantes do evento' })
    async certificates(@Param('eventoId') eventoId: string) {
        await this.service.toIssueEventCertificates(+eventoId);
        return { message: 'Certificados emitidos com sucesso' };
    }
    

    @Get(':id/pdf')
    @ApiOperation({ summary: 'Visualizar certificado em PDF' })
    async visualizePDF(@Param('id') id: string, @Res() res: Response) {
        const pdf = await this.service.generatePDF(+id);
        res.set({ 'Content-Type': 'application/pdf' });
        res.send(pdf);
    }
    */
}
