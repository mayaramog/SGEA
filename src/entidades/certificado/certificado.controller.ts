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
    @ApiForbiddenResponse({ description: 'Acesso negado - só pode baixar seus próprios certificados' })
    async downloadPDF(@Param('id') id: string, @Request() req, @Res() res: Response) {
        const cert = await this.service.findOne(+id);
        
        if (cert.usuario.id !== req.user.id) {
            throw new ForbiddenException('Você só pode baixar seus próprios certificados');
        }
        
        const pdf = await this.service.generatePDF(+id);
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="certificado-${id}.pdf"`
        });
        res.send(pdf);
    }

    @Get('participant/:id')
    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Listar todos os certificados emitidos para um participante' })
    @ApiOkResponse({ type: [Certificado] })
    @ApiForbiddenResponse({ description: 'Acesso negado - só pode acessar seus próprios certificados' })
    async getParticipantCertificates(@Param('id') id: string, @Request() req): Promise<Certificado[]> {
        if (req.user.id !== +id) {
            throw new ForbiddenException('Você só pode acessar seus próprios certificados');
        }
        return this.service.findByParticipante(+id);
    }

    @Get('speaker/:id')
    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Listar todos os certificados emitidos para um palestrante' })
    @ApiOkResponse({ type: [Certificado] })
    @ApiForbiddenResponse({ description: 'Acesso negado - só pode acessar seus próprios certificados' })
    async getSpeakerCertificates(@Param('id') id: string, @Request() req): Promise<Certificado[]> {
        if (req.user.id !== +id) {
            throw new ForbiddenException('Você só pode acessar seus próprios certificados');
        }
        return this.service.findByPalestrante(+id);
    }

    @Get('validate/:code')
    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Validar a autenticidade de um certificado com base em seu código único' })
    @ApiOkResponse({
        schema: {
            type: 'object',
            properties: {
                status: { type: 'string' },
                nome: { type: 'string' },
                evento: { type: 'string' },
                data: { type: 'string', format: 'date-time' }
            }
        }
    })
    @ApiForbiddenResponse({ description: 'Acesso negado - só pode validar seus próprios certificados' })
    async validateCertificate(@Param('code') code: string, @Request() req) {
        const result = await this.service.validateCertificate(code);
        
        if (result.valid !== false) {
            const cert = await this.service.findByCode(code);
            if (cert && cert.usuario.id !== req.user.id) {
                throw new ForbiddenException('Você só pode validar seus próprios certificados');
            }
        }
        
        return result;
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
    @ApiForbiddenResponse({ description: 'Acesso negado - só pode revogar seus próprios certificados' })
    async revokeCertificate(@Param('id') id: string, @Request() req) {
        const cert = await this.service.findOne(+id);
        
        if (cert.usuario.id !== req.user.id) {
            throw new ForbiddenException('Você só pode revogar seus próprios certificados');
        }
        
        return this.service.revokeCertificate(+id);
    }
}