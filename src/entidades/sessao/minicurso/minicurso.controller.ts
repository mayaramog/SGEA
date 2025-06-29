import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiBody, ApiConsumes, ApiNoContentResponse } from '@nestjs/swagger';
import { SessaoService } from '../sessao.service';
import { Minicurso } from './minicurso.entity';
import { SessaoTipo } from '../sessao.enum';
import { CreateMinicursoDto } from './dtos/create-minicurso.dto';

@ApiTags('sessions')
@Controller('events/:id/sessions/workshop')
export class MinicursoController {
    constructor(private readonly sessaoService: SessaoService) {}

    @Post()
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
            speakerId: { type: 'number', example: 1 },
            inscricaoAutomatica: { type: 'boolean', example: true, default: true, nullable: false },
        },
        required: ['titulo', 'dataHora', 'capacidadeMaxima', 'speakerId', 'inscricaoAutomatica', 'duracao'],
        },
    })
    @ApiCreatedResponse({ type: Minicurso })
    create(
        @Param('id', ParseIntPipe) id: number,
        @Body()
        dto: CreateMinicursoDto,
    ): Promise<Minicurso> {
        return this.sessaoService.create({ ...dto, tipo: SessaoTipo.Minicurso, eventoId: id });
    }
}
