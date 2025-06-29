import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe, Query, BadRequestException, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiBody, ApiConsumes, ApiNoContentResponse, ApiBearerAuth} from '@nestjs/swagger';
import { SessaoService } from '../sessao.service';
import { Palestra } from './palestra.entity';
import { SessaoTipo } from '../sessao.enum';
import { JwtAuthGuard } from '../../../auth/jwt/jwt-auth.guard';
import { RolesGuard } from '../../../auth/roles/roles.guard';
import { Roles } from '../../../auth/roles/roles.decorator';
import { Role } from '../../../auth/roles/roles.enum';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiTags('sessions')
@Controller('events/:id/sessions/lecture')
export class PalestraController {
    constructor(private readonly sessaoService: SessaoService) {}

    @Post()
    @Roles(Role.Organizador)
    @ApiOperation({ summary: 'Criar palestra para um evento específico' })
    @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
            titulo: { type: 'string', example: 'Patterns em Node' },
            descricao: { type: 'string', example: 'Design patterns aplicados em backend.' },
            duracao: { type: 'number', description: 'Duração da palestra em horas', example: 2 },
            dataHora: { type: 'string', format: 'date-time', example: '2023-05-10T11:00:00Z' },
            speakerId: { type: 'number', example: 1 },
            inscricaoAutomatica: { type: 'boolean', example: true, default: true, nullable: false },
            },
            required: ['titulo', 'dataHora', 'speakerId', 'inscricaoAutomatica'],
        }
    })
    @ApiCreatedResponse({ type: Palestra })
    create(
        @Param('id', ParseIntPipe) id: number,
        @Body()
        dto: Partial<Palestra> & {speakerId: number },
    ): Promise<Palestra> {
        return this.sessaoService.create({ ...dto, tipo: SessaoTipo.Palestra, eventoId: id});
    }
}
