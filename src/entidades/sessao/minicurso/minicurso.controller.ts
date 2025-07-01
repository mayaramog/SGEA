import { Controller, Post, Body, Param, ParseIntPipe, UseGuards, Request } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../auth/jwt/jwt-auth.guard';
import { RolesGuard } from '../../../auth/roles/roles.guard';
import { Roles } from '../../../auth/roles/roles.decorator';
import { Role } from '../../../auth/roles/roles.enum';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { SessaoService } from '../sessao.service';
import { Minicurso } from './minicurso.entity';
import { SessaoTipo } from '../sessao.enum';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiTags('sessions')
@Controller('events/:id/sessions/workshop')
export class MinicursoController {
    constructor(private readonly sessaoService: SessaoService) {}

    @Post()
    @Roles(Role.Organizador)
    @ApiOperation({ summary: 'Criar minicurso para um evento específico' })
    @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
    @ApiBody({
        schema: {
        type: 'object',
        properties: {
            titulo: { type: 'string', example: 'Introdução ao TS' },
            descricao: { type: 'string', example: '...' },
            duracao: { type: 'number', example: 60 },
            dataHora: { type: 'string', format: 'date-time', example: '2023-05-10T11:00:00Z' },
            capacidadeMaxima: { type: 'number', example: 30 },
            palestranteId: { type: 'number' },
            inscricaoAutomatica: { type: 'boolean', example: true, default: true, nullable: false },
        },
        required: ['titulo', 'dataHora', 'capacidadeMaxima', 'inscricaoAutomatica', 'duracao', 'palestranteId'],
        },
    })
    @ApiCreatedResponse({ type: Minicurso })
    @ApiBadRequestResponse({
        description: 'O usuário não é um palestrante',
        schema: {
            example: {
            statusCode: 400,
            timestamp: '2025-06-29T23:14:10.092Z',
            path: '/events/1/sessions/workshop',
            method: 'POST',
            errorName: 'BadRequestException',
            message: 'O usuário não é um palestrante'
            },
        },
    })
    create(
        @Param('id', ParseIntPipe) id: number,
        @Request() req,
        @Body()
        dto: Partial<Minicurso>,
    ): Promise<Minicurso> {
        return this.sessaoService.create({
            ...dto,
            tipo: SessaoTipo.Minicurso,
            eventoId: id,
        });
    }
}
