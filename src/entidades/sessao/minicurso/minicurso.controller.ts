import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiBody, ApiConsumes, ApiNoContentResponse } from '@nestjs/swagger';
import { SessaoService } from '../sessao.service';
import { Minicurso } from './minicurso.entity';
import { SessaoTipo } from '../sessao.enum';

@ApiTags('sessions')
@Controller('sessions/workshop')
export class MinicursoController {
    constructor(private readonly sessaoService: SessaoService) {}

    @Post()
    @ApiOperation({ summary: 'Criar minicurso' })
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
            eventoId: { type: 'number', example: 1 },
            speakerId: { type: 'number', example: 1 },
            inscricaoAutomatica: { type: 'boolean', example: true, default: true, nullable: false },
        },
        required: ['titulo', 'dataHora', 'eventoId', 'capacidadeMaxima', 'speakerId', 'inscricaoAutomatica'],
        },
    })
    @ApiCreatedResponse({ type: Minicurso })
    create(
        @Body()
        dto: Partial<Minicurso> & { eventoId: number; speakerId: number },
    ): Promise<Minicurso> {
        return this.sessaoService.create({ ...dto, tipo: SessaoTipo.Minicurso }) as Promise<Minicurso>;
    }
}
