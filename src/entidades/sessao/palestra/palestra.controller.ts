import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe, Query, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiBody, ApiConsumes, ApiNoContentResponse} from '@nestjs/swagger';
import { SessaoService } from '../sessao.service';
import { Palestra } from './palestra.entity';
import { SessaoTipo } from '../sessao.enum';

@ApiTags('sessions')
@Controller('sessions/lecture')
export class PalestraController {
    constructor(private readonly sessaoService: SessaoService) {}

    @Post()
    @ApiOperation({ summary: 'Criar palestra' })
    @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
            titulo: { type: 'string', example: 'Patterns em Node' },
            descricao: { type: 'string', example: 'Design patterns aplicados em backend.' },
            duracao: { type: 'number', description: 'Duração da palestra em horas', example: 2 },
            dataHora: { type: 'string', format: 'date-time', example: '2023-05-10T11:00:00Z' },
            eventoId: { type: 'number', example: 1 },
            speakerId: { type: 'number', example: 1 },
            inscricaoAutomatica: { type: 'boolean', example: true, default: true, nullable: false },
            },
            required: ['titulo', 'dataHora', 'eventoId', 'speakerId', 'inscricaoAutomatica'],
        }
    })
    @ApiCreatedResponse({ type: Palestra })
    create(
        @Body()
        dto: Partial<Palestra> & { eventoId: number; speakerId: number },
    ): Promise<Palestra> {
        return this.sessaoService.create({ ...dto, tipo: SessaoTipo.Palestra });
    }
}
