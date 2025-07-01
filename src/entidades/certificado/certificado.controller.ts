import { Controller, Get, Param, Res, UseGuards, Patch, Request, ForbiddenException } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiOkResponse, ApiForbiddenResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt/jwt-auth.guard';
import { Response } from 'express';
import { CertificadoService } from './certificado.service';

import { Certificado } from './certificado.entity';

@ApiTags('certificates')
@Controller('certificates')
export class CertificadoController {
    constructor(private readonly service: CertificadoService) {}

    @Get(':id/pdf')
    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Baixar certificado em PDF' })
    async downloadPDF(@Param('id') id: string, @Request() req, @Res() res: Response) {
        return this.service.downloadPDF(+id, req.user.id, res);
    }

    @Get('participant/:id')
    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Listar todos os certificados emitidos para um participante' })
    @ApiOkResponse({ type: [Certificado] })
    async getParticipantCertificates(@Param('id') id: string, @Request() req): Promise<Certificado[]> {
        return this.service.findByParticipant(+id, req.user.id);
    }

    @Get('speaker/:id')
    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Listar todos os certificados emitidos para um palestrante' })
    @ApiOkResponse({ type: [Certificado] })
    async getSpeakerCertificates(@Param('id') id: string, @Request() req): Promise<Certificado[]> {
        return this.service.findBySpeaker(+id, req.user.id);
    }

    @Get('validate/:code')
    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Validar a autenticidade de um certificado com base em seu código único' })
    @ApiOkResponse({
        schema: {
            type: 'object',
            properties: {
                id: { type: 'number' },
                status: { type: 'string' },
                nome: { type: 'string' },
                data: { type: 'string', format: 'date-time' }
            }
        }
    })
    async validateCertificate(@Param('code') code: string, @Request() req) {
        return this.service.validateCertificate(code, req.user.id);
    }

    @Patch('validate/:id/revoke')
    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Revogar um certificado emitido' })
    @ApiOkResponse({
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string' }
            }
        }
    })
    async revokeCertificate(@Param('id') id: string, @Request() req) {
        return this.service.revokeCertificate(+id, req.user.id);
    }
}