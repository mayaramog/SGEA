import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiBody, ApiConsumes, ApiNoContentResponse } from '@nestjs/swagger';
import { SessaoService } from '../sessao.service';
import { Minicurso } from './minicurso.entity';
import { SessaoTipo } from '../sessao.enum';

@ApiTags('sessions')
@Controller('sessions/minicurso')
export class MinicursoController {
    constructor(private readonly sessaoService: SessaoService) {}

    @Get(':id')
    @ApiOperation({ summary: 'Obter minicurso por ID' })
    @ApiOkResponse({ type: Minicurso })
    findOne(@Param('id', ParseIntPipe) id: number): Promise<Minicurso> {
        return this.sessaoService.findOne(id) as Promise<Minicurso>;
    }

    @Post()
    @ApiOperation({ summary: 'Criar minicurso' })
    @ApiConsumes('application/x-www-form-urlencoded')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                titulo: { type: 'string', example: 'Introdução ao TS' },
                descricao: { type: 'string', example: 'Breve overview do TypeScript.' },
                duracao : { type: 'number', example: 120 },
                dataHora: { type: 'string', format: 'date-time', example: '2023-05-10T09:00:00Z' },
                capacidadeMaxima: { type: 'number', example: 30 },
                eventoId: { type: 'number', example: 1 },
            },
            required: ['titulo', 'dataHora', 'capacidadeMaxima', 'eventoId'],
        }
    })
    @ApiCreatedResponse({ type: Minicurso })
    create(@Body() dto: Partial<Minicurso> & { eventoId: number }): Promise<Minicurso> {
        return this.sessaoService.create({ ...dto, tipo: SessaoTipo.Minicurso }) as Promise<Minicurso>;
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Atualizar minicurso por ID' })
    @ApiOkResponse({ type: Minicurso })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: Partial<Minicurso> & { eventoId?: number },
    ): Promise<Minicurso> {
        return this.sessaoService.update(id, { ...dto, tipo: SessaoTipo.Minicurso }) as Promise<Minicurso>;
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Remover minicurso por ID' })
    @ApiNoContentResponse()
    remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
        return this.sessaoService.remove(id);
    }
}
