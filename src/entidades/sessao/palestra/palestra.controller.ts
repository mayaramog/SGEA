import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe, Query, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiBody, ApiConsumes, ApiNoContentResponse} from '@nestjs/swagger';
import { SessaoService } from '../sessao.service';
import { Palestra } from './palestra.entity';
import { SessaoTipo } from '../sessao.enum';

@ApiTags('sessions')
@Controller('sessions/palestra')
export class PalestraController {
    constructor(private readonly sessaoService: SessaoService) {}

    @Get(':id')
    @ApiOperation({ summary: 'Obter palestra por ID' })
    @ApiOkResponse({ type: Palestra })
    findOne(@Param('id', ParseIntPipe) id: number): Promise<Palestra> {
        return this.sessaoService.findOne(id) as Promise<Palestra>;
    }

    @Post()
    @ApiOperation({ summary: 'Criar palestra' })
    @ApiConsumes('application/x-www-form-urlencoded')
    @ApiBody({
        schema: {
        type: 'object',
        properties: {
            titulo: { type: 'string', example: 'Patterns em Node' },
            descricao: { type: 'string', example: 'Design patterns aplicados em backend.' },
            duracao : { type: 'number', example: 120 },
            dataHora: { type: 'string', format: 'date-time', example: '2023-05-10T11:00:00Z' },
            eventoId: { type: 'number', example: 1 },
        },
        required: ['titulo', 'dataHora', 'eventoId'],
        }
    })
    @ApiCreatedResponse({ type: Palestra })
    create(@Body() dto: Partial<Palestra> & { eventoId: number }): Promise<Palestra> {
        return this.sessaoService.create({ ...dto, tipo: SessaoTipo.Palestra });
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Atualizar palestra por ID' })
    @ApiOkResponse({ type: Palestra })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: Partial<Palestra> & { eventoId?: number },
    ): Promise<Palestra> {
        return this.sessaoService.update(id, { ...dto, tipo: SessaoTipo.Palestra }) as Promise<Palestra>;
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Remover palestra por ID' })
    @ApiNoContentResponse()
    remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
        return this.sessaoService.remove(id);
    }
}
